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
const firestore_1 = require("firebase-admin/firestore");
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
            const messageData = {
                userId: user.uid,
                userName: user.displayName || user.email || 'unknown',
                content: input.content.trim(),
                parentId: null,
                status: 'active',
                contentFlag: [],
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
                updatedAt: admin.firestore.FieldValue.serverTimestamp(),
                replies: []
            };
            const firestore = admin.firestore();
            const messageRef = await firestore.collection('userMessages').add(messageData);
            return {
                success: true,
                data: { id: messageRef.id },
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
            let messages = snapshot.docs.map(doc => (Object.assign({ id: doc.id }, (0, firebaseUtils_1.convertTimestamps)(doc.data()))));
            // Filter out messages that have been reported by the current user
            if (user) {
                messages = messages.filter(message => {
                    if (!message.contentFlag || message.contentFlag.length === 0) {
                        return true;
                    }
                    const hasUserReport = message.contentFlag.some(report => report.reportedByUserId === user.uid);
                    return !hasUserReport;
                });
            }
            // Get replies for each message
            for (const message of messages) {
                const repliesSnapshot = await firestore.collection('userMessages')
                    .where('parentId', '==', message.id)
                    .where('status', '==', 'active')
                    .orderBy('createdAt', 'asc')
                    .get();
                let replies = repliesSnapshot.docs.map(doc => (Object.assign({ id: doc.id }, (0, firebaseUtils_1.convertTimestamps)(doc.data()))));
                // Filter replies that current user has reported
                if (user) {
                    replies = replies.filter(reply => {
                        if (!reply.contentFlag || reply.contentFlag.length === 0) {
                            return true;
                        }
                        const hasUserReport = reply.contentFlag.some(report => report.reportedByUserId === user.uid);
                        return !hasUserReport;
                    });
                }
                message.replies = replies;
            }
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
    async getMessageById(messageId, user) {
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
            const message = Object.assign({ id: messageDoc.id }, (0, firebaseUtils_1.convertTimestamps)(messageData));
            // Check if user has reported this message
            if (user && message.contentFlag && message.contentFlag.length > 0) {
                const hasUserReport = message.contentFlag.some(report => report.reportedByUserId === user.uid);
                if (hasUserReport) {
                    throw new types_1.NotFoundError('Message not found');
                }
            }
            // Get replies
            const repliesSnapshot = await firestore.collection('userMessages')
                .where('parentId', '==', messageId)
                .where('status', '==', 'active')
                .orderBy('createdAt', 'asc')
                .get();
            let replies = repliesSnapshot.docs.map(doc => (Object.assign({ id: doc.id }, (0, firebaseUtils_1.convertTimestamps)(doc.data()))));
            // Filter replies that current user has reported
            if (user) {
                replies = replies.filter(reply => {
                    if (!reply.contentFlag || reply.contentFlag.length === 0) {
                        return true;
                    }
                    const hasUserReport = reply.contentFlag.some(report => report.reportedByUserId === user.uid);
                    return !hasUserReport;
                });
            }
            message.replies = replies;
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
                updatedAt: admin.firestore.FieldValue.serverTimestamp()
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
                updatedAt: admin.firestore.FieldValue.serverTimestamp()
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
                    updatedAt: admin.firestore.FieldValue.serverTimestamp()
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
            const replyData = {
                userId: user.uid,
                userName: user.displayName || user.email || 'unknown',
                content: input.content.trim(),
                parentId: parentMessageId,
                status: 'active',
                contentFlag: [],
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
                updatedAt: admin.firestore.FieldValue.serverTimestamp(),
                replies: []
            };
            const replyRef = await firestore.collection('userMessages').add(replyData);
            return {
                success: true,
                data: { id: replyRef.id },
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
    async reportMessage(messageId, user, reason, notes) {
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
            // Check if user has already reported this message
            if (messageData.contentFlag && messageData.contentFlag.length > 0) {
                const existingReport = messageData.contentFlag.find((report) => report.reportedByUserId === user.uid);
                if (existingReport) {
                    throw new types_1.ValidationError('You have already reported this message');
                }
            }
            const reportData = {
                reportedDate: new Date(),
                reportedByUserId: user.uid,
                reportedByName: user.displayName || user.email || 'unknown',
                reviewStatus: 'pending',
                reviewedAt: null,
                reviewedByUserId: null,
                reason: reason,
                notes: notes
            };
            // Add to message's content flag array
            await messageDoc.ref.update({
                contentFlag: firestore_1.FieldValue.arrayUnion(reportData)
            });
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