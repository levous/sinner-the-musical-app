import * as admin from 'firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';
import { UserRecord } from 'firebase-admin/auth';
import * as crypto from 'crypto';
import { findAndUpdateMessage, hasUserReportedMessage, findMessage } from '../utils/messageUtils';
import { 
  IMessageService,
  MessageCreateInput,
  MessageUpdateInput,
  MessageReplyInput,
  PaginationInput,
  ValidationError,
  NotFoundError,
  AuthorizationError,
  ServiceError
} from './types';
import { UserMessage, ApiResponse, PaginatedResponse, ContentReport, ContentReportReference } from '../types';
import { convertTimestamps } from '../utils/firebaseUtils';

export class MessageService implements IMessageService {
  
  async createMessage(user: UserRecord, input: MessageCreateInput): Promise<ApiResponse<{ id: string }>> {
    try {
      if (!input.content || input.content.trim().length === 0) {
        throw new ValidationError('Message content is required');
      }

      if (input.content.length > 1000) {
        throw new ValidationError('Message content cannot exceed 1000 characters');
      }

      const uuid = crypto.randomUUID();
      const messageData = {
        id: uuid,
        userId: user.uid,
        userName: user.displayName || user.email || 'unknown',
        content: input.content.trim(),
        parentId: null,
        status: 'active',
        contentFlags: [],
        createdAt: Date(),
        updatedAt: Date(),
        replies: []
      };

      const firestore = admin.firestore();
      const messageRef = await firestore.collection('userMessages').doc(uuid).set(messageData);

      return {
        success: true,
        data: { id: uuid },
        message: 'Message created successfully'
      };
    } catch (error) {
      if (error instanceof ValidationError) {
        throw error;
      }
      console.error('Error creating message:', error);
      throw new ServiceError('Failed to create message', 500);
    }
  }

  async getAllMessages(user: UserRecord | null, pagination: PaginationInput): Promise<PaginatedResponse<UserMessage>> {
    try {
      const firestore = admin.firestore();
      const { page = 1, limit = 20 } = pagination;
      
      const pageNum = Math.max(1, page);
      const limitNum = Math.min(50, Math.max(1, limit));
      const offset = (pageNum - 1) * limitNum;

      // Get only top-level messages (parentId is null)
      const [snapshot, totalSnapshot] = await Promise.all([
        firestore.collection('userMessages')
          .where('status', '==', 'active')
          .where('parentId', '==', null)
          .orderBy('createdAt', 'desc')
          .offset(offset)
          .limit(limitNum)
          .get(),
        firestore.collection('userMessages')
          .where('status', '==', 'active')
          .where('parentId', '==', null)
          .count()
          .get()
      ]);

      const normalizeMessage = (message: UserMessage): UserMessage => {

        const convertedMessage: UserMessage = convertTimestamps(message) as UserMessage;
        // Normalize replies if any
        if (convertedMessage.replies && Array.isArray(convertedMessage.replies)) {
          const normalizedReplies = convertedMessage.replies.map((reply: any) => {
            return convertTimestamps(reply) as UserMessage;
          });
          convertedMessage.replies = normalizedReplies;
        }
        return convertedMessage;
      };

      const hasUserReport = (message: UserMessage): boolean => {
        if (user && message.contentFlags && message.contentFlags.length > 0) {
          return message.contentFlags.some(report => 
            report.reporterUserId === user.uid
          );
        }
        return false;
      };  

      const filterReportedMessages = (messages: UserMessage[]): UserMessage[] => {
        // Filter out messages that have been reported by the current user
        if (!user) { 
          return messages; 
        } else {
          const filteredMessages: UserMessage[] = [];
          for (const message of messages) {
            if (!hasUserReport(message)) {
              // Also filter replies recursively
              if (message.replies && message.replies.length > 0) {
                message.replies = filterReportedMessages(message.replies);
              }
              filteredMessages.push(message);
            }
          }
          return filteredMessages;
        }
      };

      let messages = snapshot.docs.map(doc => ({
        ...normalizeMessage(doc.data() as UserMessage)
      })) as UserMessage[];
      
      messages = filterReportedMessages(messages);

      const total = totalSnapshot.data().count;
      const totalPages = Math.ceil(total / limitNum);

      return {
        success: true,
        data: messages,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages,
          hasNext: pageNum < totalPages,
          hasPrev: pageNum > 1
        }
      };
    } catch (error) {
      console.error('Error fetching messages:', error);
      throw new ServiceError('Failed to fetch messages', 500);
    }
  }

  async getMessageById(messageId: string, user: UserRecord | null, filterIfFlagged: boolean = true, showDeleted: boolean = false): Promise<ApiResponse<UserMessage>> {
    try {
      const firestore = admin.firestore();
      const messageDoc = await firestore.collection('userMessages').doc(messageId).get();

      if (!messageDoc.exists) {
        throw new NotFoundError('Message not found');
      }

      const messageData = messageDoc.data()!;
      
      if (!showDeleted && messageData.status !== 'active') {
        throw new NotFoundError('Message was deleted');
      }

      const message = {
        id: messageDoc.id,
        ...convertTimestamps(messageData)
      } as UserMessage;

      // Check if user has reported this message
      if (filterIfFlagged && user && message.contentFlags && message.contentFlags.length > 0) {
        const hasUserReport = message.contentFlags.some(report => 
          report.reporterUserId === user.uid
        );
        
        if (hasUserReport) {
          throw new NotFoundError('Message not found. Flagged.');
        }
      }

      return {
        success: true,
        data: message,
        message: 'Message retrieved successfully'
      };
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      console.error('Error fetching message:', error);
      throw new ServiceError('Failed to fetch message', 500);
    }
  }

  async updateMessage(messageId: string, user: UserRecord, updates: MessageUpdateInput): Promise<ApiResponse> {
    try {
      const firestore = admin.firestore();
      const messageDoc = await firestore.collection('userMessages').doc(messageId).get();

      if (!messageDoc.exists) {
        throw new NotFoundError('Message not found');
      }

      const messageData = messageDoc.data()!;
      
      if (messageData.status !== 'active') {
        throw new NotFoundError('Message not found');
      }

      if (messageData.userId !== user.uid) {
        throw new AuthorizationError('Not authorized to update this message');
      }

      if (!updates.content || updates.content.trim().length === 0) {
        throw new ValidationError('Message content is required');
      }

      if (updates.content.length > 1000) {
        throw new ValidationError('Message content cannot exceed 1000 characters');
      }

      await messageDoc.ref.update({
        content: updates.content.trim(),
        updatedAt: Date()
      });

      return {
        success: true,
        message: 'Message updated successfully'
      };
    } catch (error) {
      if (error instanceof NotFoundError || error instanceof AuthorizationError || error instanceof ValidationError) {
        throw error;
      }
      console.error('Error updating message:', error);
      throw new ServiceError('Failed to update message', 500);
    }
  }

  async deleteMessage(messageId: string, user: UserRecord): Promise<ApiResponse> {
    try {
      // TODO: must find the message if it is a reply
      const firestore = admin.firestore();
      const messageDoc = await firestore.collection('userMessages').doc(messageId).get();

      if (!messageDoc.exists) {
        throw new NotFoundError('Message not found');
      }

      const messageData = messageDoc.data()!;
      
      if (messageData.status !== 'active') {
        throw new NotFoundError('Message not found');
      }

      if (messageData.userId !== user.uid) {
        throw new AuthorizationError('Not authorized to delete this message');
      }

      // Soft delete - set status to 'deleted'
      await messageDoc.ref.update({
        status: 'deleted',
        updatedAt: Date()
      });

      // Also soft delete all replies
      const repliesSnapshot = await firestore.collection('userMessages')
        .where('parentId', '==', messageId)
        .where('status', '==', 'active')
        .get();

      const batch = firestore.batch();
      repliesSnapshot.docs.forEach(replyDoc => {
        batch.update(replyDoc.ref, {
          status: 'deleted',
          updatedAt: Date()
        });
      });

      await batch.commit();

      return {
        success: true,
        message: 'Message deleted successfully'
      };
    } catch (error) {
      if (error instanceof NotFoundError || error instanceof AuthorizationError) {
        throw error;
      }
      console.error('Error deleting message:', error);
      throw new ServiceError('Failed to delete message', 500);
    }
  }

  async replyToMessage(parentMessageId: string, user: UserRecord, input: MessageReplyInput): Promise<ApiResponse<{ id: string }>> {
    try {
      const firestore = admin.firestore();
      // Verify parent message exists and is active
      const parentMessageDoc = await firestore.collection('userMessages').doc(parentMessageId).get();
      
      if (!parentMessageDoc.exists) {
        throw new NotFoundError('Parent message not found');
      }

      const parentMessageData = parentMessageDoc.data()!;
      
      if (parentMessageData.status !== 'active') {
        throw new NotFoundError('Parent message not found');
      }

      // Prevent nested replies (only one level deep)
      if (parentMessageData.parentId !== null) {
        throw new ValidationError('Cannot reply to a reply');
      }

      if (!input.content || input.content.trim().length === 0) {
        throw new ValidationError('Reply content is required');
      }

      if (input.content.length > 1000) {
        throw new ValidationError('Reply content cannot exceed 1000 characters');
      }

      const uuid = crypto.randomUUID();

      const replyData = {
        id: uuid,
        userId: user.uid,
        userName: user.displayName || user.email || 'unknown',
        content: input.content.trim(),
        parentId: parentMessageId,
        status: 'active',
        contentFlags: [],
        createdAt: Date(),
        updatedAt: Date(),
        replies: []
      };

      parentMessageData.replies.push(replyData);
      parentMessageData.updatedAt = Date();

      const replyRef = await firestore.collection('userMessages').doc(parentMessageId).set(parentMessageData);

      return {
        success: true,
        data: { id: uuid },
        message: 'Reply created successfully'
      };
    } catch (error) {
      if (error instanceof NotFoundError || error instanceof ValidationError) {
        throw error;
      }
      console.error('Error creating reply:', error);
      throw new ServiceError('Failed to create reply', 500);
    }
  }

  async reportMessage(messageId: string, messageParentId: string | undefined, user: UserRecord, reason: string, notes: string): Promise<ApiResponse> {
    console.log(`User ${user.uid} reporting message ${messageId} for reason: ${reason}`);
    try {
      const firestore = admin.firestore();
      const parentId = messageParentId || null;

      // Check if user has already reported this message
      const hasReported = await hasUserReportedMessage(messageId, user.uid, parentId);
      if (hasReported) {
        throw new ValidationError('You have already reported this message');
      }

      // Verify the message exists (either as top-level or reply)
      const message = await findMessage(messageId, parentId);
      if (!message || message.status !== 'active') {
        throw new NotFoundError('Message not found');
      }

      const uuid = crypto.randomUUID();
      const reportData: ContentReport = {
        id: uuid,
        reportedContentId: messageId,
        reportedContentParentId: parentId,
        contentType: 'userMessage',
        reportedAt: new Date(),
        reporterUserId: user.uid,
        reporterUserName: user.displayName || user.email || 'unknown',
        reason: reason,
        reviewStatus: 'pending' as const,
        reviewedByUserId: null,
        reviewedAt: null,
        notes: notes
      };

      const reportRefData: ContentReportReference = {
        id: uuid,
        reporterUserId: user.uid
      };

      // Add to message's content flag array using shared utility
      await findAndUpdateMessage({
        messageId,
        parentId,
        updateData: {},
        arrayFieldUpdates: [{
          fieldName: 'contentFlags',
          operation: 'add',
          value: reportRefData
        }]
      });

      // Create a separate document for the report
      await firestore.collection('contentReports').doc(uuid).set(reportData);

      return {
        success: true,
        message: 'Message reported successfully'
      };
    } catch (error) {
      if (error instanceof NotFoundError || error instanceof ValidationError) {
        throw error;
      }
      console.error('Error reporting message:', error);
      throw new ServiceError('Failed to report message', 500);
    }
  }
}

export const messageService = new MessageService();