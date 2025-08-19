import * as admin from 'firebase-admin';
import { UserMessage } from '../types';
import { NotFoundError } from '../services/types';
import { FieldValue } from 'firebase-admin/firestore';

/**
 * Utility functions for finding and updating messages that may be nested as replies
 */

export interface MessageUpdateData {
  [key: string]: any;
}

export interface MessageFindAndUpdateOptions {
  messageId: string;
  parentId?: string | null;
  updateData: MessageUpdateData;
  batch?: admin.firestore.WriteBatch;
  arrayFieldUpdates?: {
    fieldName: string;
    operation: 'add' | 'remove';
    value: any;
  }[];
}

/**
 * Finds and updates a message, handling both top-level messages and replies nested in parent messages
 */
export async function findAndUpdateMessage(options: MessageFindAndUpdateOptions): Promise<void> {
  const { messageId, parentId, updateData, batch, arrayFieldUpdates } = options;
  const firestore = admin.firestore();

  if (parentId) {
    // This is a reply message - update within parent's replies array
    const parentRef = firestore.collection('userMessages').doc(parentId);
    const parentDoc = await parentRef.get();
    
    if (!parentDoc.exists) {
      throw new NotFoundError('Parent message not found');
    }

    const parentData = parentDoc.data();
    let replies = parentData?.replies || [];
    
    // Find and update the specific reply
    replies = replies.map((reply: any) => {
      if (reply.id === messageId) {
        const updatedReply = { ...reply, ...updateData };
        
        // Handle array field updates (like contentFlags)
        if (arrayFieldUpdates) {
          arrayFieldUpdates.forEach(arrayUpdate => {
            const { fieldName, operation, value } = arrayUpdate;
            if (!updatedReply[fieldName]) {
              updatedReply[fieldName] = [];
            }
            
            if (operation === 'add') {
              // Add to array if not already present
              const existingIndex = updatedReply[fieldName].findIndex((item: any) => 
                item.id === value.id || 
                (item.reporterUserId && item.reporterUserId === value.reporterUserId)
              );
              
              if (existingIndex === -1) {
                updatedReply[fieldName].push(value);
              } else {
                // Update existing item
                updatedReply[fieldName][existingIndex] = { ...updatedReply[fieldName][existingIndex], ...value };
              }
            } else if (operation === 'remove') {
              updatedReply[fieldName] = updatedReply[fieldName].filter((item: any) => 
                item.id !== value.id && 
                !(item.reporterUserId && item.reporterUserId === value.reporterUserId)
              );
            }
          });
        }
        
        return updatedReply;
      }
      return reply;
    });
    
    const parentUpdateData = {
      replies,
      updatedAt: new Date()
    };
    
    if (batch) {
      batch.update(parentRef, parentUpdateData);
    } else {
      await parentRef.update(parentUpdateData);
    }
    
  } else {
    // This is a top-level message
    const messageRef = firestore.collection('userMessages').doc(messageId);
    const messageDoc = await messageRef.get();
    
    if (!messageDoc.exists) {
      throw new NotFoundError('Message not found');
    }

    const finalUpdateData: any = { 
      ...updateData, 
      updatedAt: new Date()
    };
    
    // Handle array field updates (like contentFlags)
    if (arrayFieldUpdates) {
      arrayFieldUpdates.forEach(arrayUpdate => {
        const { fieldName, operation, value } = arrayUpdate;
        
        if (operation === 'add') {
          finalUpdateData[fieldName] = FieldValue.arrayUnion(value);
        } else if (operation === 'remove') {
          finalUpdateData[fieldName] = FieldValue.arrayRemove(value);
        }
      });
    }
    
    if (batch) {
      batch.update(messageRef, finalUpdateData);
    } else {
      await messageRef.update(finalUpdateData);
    }
  }
}

/**
 * Finds a message and returns its data, handling both top-level messages and replies
 */
export async function findMessage(messageId: string, parentId?: string | null): Promise<UserMessage | null> {
  const firestore = admin.firestore();

  if (parentId) {
    // This is a reply message - find within parent's replies array
    const parentRef = firestore.collection('userMessages').doc(parentId);
    const parentDoc = await parentRef.get();
    
    if (!parentDoc.exists) {
      return null;
    }

    const parentData = parentDoc.data();
    const replies = parentData?.replies || [];
    
    return replies.find((reply: UserMessage) => reply.id === messageId) || null;
    
  } else {
    // This is a top-level message
    const messageRef = firestore.collection('userMessages').doc(messageId);
    const messageDoc = await messageRef.get();
    
    if (!messageDoc.exists) {
      return null;
    }

    return { id: messageDoc.id, ...messageDoc.data() } as UserMessage;
  }
}

/**
 * Checks if a user has already reported a specific message
 */
export async function hasUserReportedMessage(
  messageId: string, 
  userId: string, 
  parentId?: string | null
): Promise<boolean> {
  const message = await findMessage(messageId, parentId);
  
  if (!message || !message.contentFlags) {
    return false;
  }

  return message.contentFlags.some(flag => flag.reporterUserId === userId);
}