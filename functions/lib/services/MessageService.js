"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.messageService = exports.MessageService = void 0;
const admin = __importStar(require("firebase-admin"));
const crypto = __importStar(require("crypto"));
const messageUtils_1 = require("../utils/messageUtils");
const types_1 = require("./types");
const firebaseUtils_1 = require("../utils/firebaseUtils");
class MessageService {
    async createMessage(user, input) {
        try {
            if (!input.content || input.content.trim().length === 0) {
                throw new types_1.ValidationError('Message content is required');
            }
            if (input.content.length > 1000) {
                throw new types_1.ValidationError('Message content cannot exceed 1000 characters');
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
        }
        catch (error) {
            if (error instanceof types_1.ValidationError) {
                throw error;
            }
            console.error('Error creating message:', error);
            throw new types_1.ServiceError('Failed to create message', 500);
        }
    }
    async getAllMessages(user, pagination) {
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
            const normalizeMessage = (message) => {
                const convertedMessage = (0, firebaseUtils_1.convertTimestamps)(message);
                // Normalize replies if any
                if (convertedMessage.replies && Array.isArray(convertedMessage.replies)) {
                    const normalizedReplies = convertedMessage.replies.map((reply) => {
                        return (0, firebaseUtils_1.convertTimestamps)(reply);
                    });
                    convertedMessage.replies = normalizedReplies;
                }
                return convertedMessage;
            };
            const hasUserReport = (message) => {
                if (user && message.contentFlags && message.contentFlags.length > 0) {
                    return message.contentFlags.some(report => report.reporterUserId === user.uid);
                }
                return false;
            };
            const filterReportedMessages = (messages) => {
                // Filter out messages that have been reported by the current user
                if (!user) {
                    return messages;
                }
                else {
                    const filteredMessages = [];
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
            let messages = snapshot.docs.map(doc => (Object.assign({}, normalizeMessage(doc.data()))));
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
        }
        catch (error) {
            console.error('Error fetching messages:', error);
            throw new types_1.ServiceError('Failed to fetch messages', 500);
        }
    }
    async getMessageById(messageId, user, filterIfFlagged = true, showDeleted = false) {
        try {
            const firestore = admin.firestore();
            const messageDoc = await firestore.collection('userMessages').doc(messageId).get();
            if (!messageDoc.exists) {
                throw new types_1.NotFoundError('Message not found');
            }
            const messageData = messageDoc.data();
            if (!showDeleted && messageData.status !== 'active') {
                throw new types_1.NotFoundError('Message was deleted');
            }
            const message = Object.assign({ id: messageDoc.id }, (0, firebaseUtils_1.convertTimestamps)(messageData));
            // Check if user has reported this message
            if (filterIfFlagged && user && message.contentFlags && message.contentFlags.length > 0) {
                const hasUserReport = message.contentFlags.some(report => report.reporterUserId === user.uid);
                if (hasUserReport) {
                    throw new types_1.NotFoundError('Message not found. Flagged.');
                }
            }
            return {
                success: true,
                data: message,
                message: 'Message retrieved successfully'
            };
        }
        catch (error) {
            if (error instanceof types_1.NotFoundError) {
                throw error;
            }
            console.error('Error fetching message:', error);
            throw new types_1.ServiceError('Failed to fetch message', 500);
        }
    }
    async updateMessage(messageId, user, updates) {
        try {
            const firestore = admin.firestore();
            const messageDoc = await firestore.collection('userMessages').doc(messageId).get();
            if (!messageDoc.exists) {
                throw new types_1.NotFoundError('Message not found');
            }
            const messageData = messageDoc.data();
            if (messageData.status !== 'active') {
                throw new types_1.NotFoundError('Message not found');
            }
            if (messageData.userId !== user.uid) {
                throw new types_1.AuthorizationError('Not authorized to update this message');
            }
            if (!updates.content || updates.content.trim().length === 0) {
                throw new types_1.ValidationError('Message content is required');
            }
            if (updates.content.length > 1000) {
                throw new types_1.ValidationError('Message content cannot exceed 1000 characters');
            }
            await messageDoc.ref.update({
                content: updates.content.trim(),
                updatedAt: Date()
            });
            return {
                success: true,
                message: 'Message updated successfully'
            };
        }
        catch (error) {
            if (error instanceof types_1.NotFoundError || error instanceof types_1.AuthorizationError || error instanceof types_1.ValidationError) {
                throw error;
            }
            console.error('Error updating message:', error);
            throw new types_1.ServiceError('Failed to update message', 500);
        }
    }
    async deleteMessage(messageId, user) {
        try {
            // TODO: must find the message if it is a reply
            const firestore = admin.firestore();
            const messageDoc = await firestore.collection('userMessages').doc(messageId).get();
            if (!messageDoc.exists) {
                throw new types_1.NotFoundError('Message not found');
            }
            const messageData = messageDoc.data();
            if (messageData.status !== 'active') {
                throw new types_1.NotFoundError('Message not found');
            }
            if (messageData.userId !== user.uid) {
                throw new types_1.AuthorizationError('Not authorized to delete this message');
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
        }
        catch (error) {
            if (error instanceof types_1.NotFoundError || error instanceof types_1.AuthorizationError) {
                throw error;
            }
            console.error('Error deleting message:', error);
            throw new types_1.ServiceError('Failed to delete message', 500);
        }
    }
    async replyToMessage(parentMessageId, user, input) {
        try {
            const firestore = admin.firestore();
            // Verify parent message exists and is active
            const parentMessageDoc = await firestore.collection('userMessages').doc(parentMessageId).get();
            if (!parentMessageDoc.exists) {
                throw new types_1.NotFoundError('Parent message not found');
            }
            const parentMessageData = parentMessageDoc.data();
            if (parentMessageData.status !== 'active') {
                throw new types_1.NotFoundError('Parent message not found');
            }
            // Prevent nested replies (only one level deep)
            if (parentMessageData.parentId !== null) {
                throw new types_1.ValidationError('Cannot reply to a reply');
            }
            if (!input.content || input.content.trim().length === 0) {
                throw new types_1.ValidationError('Reply content is required');
            }
            if (input.content.length > 1000) {
                throw new types_1.ValidationError('Reply content cannot exceed 1000 characters');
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
        }
        catch (error) {
            if (error instanceof types_1.NotFoundError || error instanceof types_1.ValidationError) {
                throw error;
            }
            console.error('Error creating reply:', error);
            throw new types_1.ServiceError('Failed to create reply', 500);
        }
    }
    async reportMessage(messageId, messageParentId, user, reason, notes) {
        console.log(`User ${user.uid} reporting message ${messageId} for reason: ${reason}`);
        try {
            const firestore = admin.firestore();
            const parentId = messageParentId || null;
            // Check if user has already reported this message
            const hasReported = await (0, messageUtils_1.hasUserReportedMessage)(messageId, user.uid, parentId);
            if (hasReported) {
                throw new types_1.ValidationError('You have already reported this message');
            }
            // Verify the message exists (either as top-level or reply)
            const message = await (0, messageUtils_1.findMessage)(messageId, parentId);
            if (!message || message.status !== 'active') {
                throw new types_1.NotFoundError('Message not found');
            }
            const uuid = crypto.randomUUID();
            const reportData = {
                id: uuid,
                reportedContentId: messageId,
                reportedContentParentId: parentId,
                contentType: 'userMessage',
                reportedAt: new Date(),
                reporterUserId: user.uid,
                reporterUserName: user.displayName || user.email || 'unknown',
                reason: reason,
                reviewStatus: 'pending',
                reviewedByUserId: null,
                reviewedAt: null,
                notes: notes
            };
            const reportRefData = {
                id: uuid,
                reporterUserId: user.uid
            };
            // Add to message's content flag array using shared utility
            await (0, messageUtils_1.findAndUpdateMessage)({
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
        }
        catch (error) {
            if (error instanceof types_1.NotFoundError || error instanceof types_1.ValidationError) {
                throw error;
            }
            console.error('Error reporting message:', error);
            throw new types_1.ServiceError('Failed to report message', 500);
        }
    }
}
exports.MessageService = MessageService;
exports.messageService = new MessageService();
//# sourceMappingURL=MessageService.js.map