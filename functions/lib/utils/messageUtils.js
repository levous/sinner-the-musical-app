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
exports.findAndUpdateMessage = findAndUpdateMessage;
exports.findMessage = findMessage;
exports.hasUserReportedMessage = hasUserReportedMessage;
const admin = __importStar(require("firebase-admin"));
const types_1 = require("../services/types");
const firestore_1 = require("firebase-admin/firestore");
/**
 * Finds and updates a message, handling both top-level messages and replies nested in parent messages
 */
async function findAndUpdateMessage(options) {
    const { messageId, parentId, updateData, batch, arrayFieldUpdates } = options;
    const firestore = admin.firestore();
    if (parentId) {
        // This is a reply message - update within parent's replies array
        const parentRef = firestore.collection('userMessages').doc(parentId);
        const parentDoc = await parentRef.get();
        if (!parentDoc.exists) {
            throw new types_1.NotFoundError('Parent message not found');
        }
        const parentData = parentDoc.data();
        let replies = (parentData === null || parentData === void 0 ? void 0 : parentData.replies) || [];
        // Find and update the specific reply
        replies = replies.map((reply) => {
            if (reply.id === messageId) {
                const updatedReply = Object.assign(Object.assign({}, reply), updateData);
                // Handle array field updates (like contentFlags)
                if (arrayFieldUpdates) {
                    arrayFieldUpdates.forEach(arrayUpdate => {
                        const { fieldName, operation, value } = arrayUpdate;
                        if (!updatedReply[fieldName]) {
                            updatedReply[fieldName] = [];
                        }
                        if (operation === 'add') {
                            // Add to array if not already present
                            const existingIndex = updatedReply[fieldName].findIndex((item) => item.id === value.id ||
                                (item.reporterUserId && item.reporterUserId === value.reporterUserId));
                            if (existingIndex === -1) {
                                updatedReply[fieldName].push(value);
                            }
                            else {
                                // Update existing item
                                updatedReply[fieldName][existingIndex] = Object.assign(Object.assign({}, updatedReply[fieldName][existingIndex]), value);
                            }
                        }
                        else if (operation === 'remove') {
                            updatedReply[fieldName] = updatedReply[fieldName].filter((item) => item.id !== value.id &&
                                !(item.reporterUserId && item.reporterUserId === value.reporterUserId));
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
        }
        else {
            await parentRef.update(parentUpdateData);
        }
    }
    else {
        // This is a top-level message
        const messageRef = firestore.collection('userMessages').doc(messageId);
        const messageDoc = await messageRef.get();
        if (!messageDoc.exists) {
            throw new types_1.NotFoundError('Message not found');
        }
        const finalUpdateData = Object.assign(Object.assign({}, updateData), { updatedAt: new Date() });
        // Handle array field updates (like contentFlags)
        if (arrayFieldUpdates) {
            arrayFieldUpdates.forEach(arrayUpdate => {
                const { fieldName, operation, value } = arrayUpdate;
                if (operation === 'add') {
                    finalUpdateData[fieldName] = firestore_1.FieldValue.arrayUnion(value);
                }
                else if (operation === 'remove') {
                    finalUpdateData[fieldName] = firestore_1.FieldValue.arrayRemove(value);
                }
            });
        }
        if (batch) {
            batch.update(messageRef, finalUpdateData);
        }
        else {
            await messageRef.update(finalUpdateData);
        }
    }
}
/**
 * Finds a message and returns its data, handling both top-level messages and replies
 */
async function findMessage(messageId, parentId) {
    const firestore = admin.firestore();
    if (parentId) {
        // This is a reply message - find within parent's replies array
        const parentRef = firestore.collection('userMessages').doc(parentId);
        const parentDoc = await parentRef.get();
        if (!parentDoc.exists) {
            return null;
        }
        const parentData = parentDoc.data();
        const replies = (parentData === null || parentData === void 0 ? void 0 : parentData.replies) || [];
        return replies.find((reply) => reply.id === messageId) || null;
    }
    else {
        // This is a top-level message
        const messageRef = firestore.collection('userMessages').doc(messageId);
        const messageDoc = await messageRef.get();
        if (!messageDoc.exists) {
            return null;
        }
        return Object.assign({ id: messageDoc.id }, messageDoc.data());
    }
}
/**
 * Checks if a user has already reported a specific message
 */
async function hasUserReportedMessage(messageId, userId, parentId) {
    const message = await findMessage(messageId, parentId);
    if (!message || !message.contentFlags) {
        return false;
    }
    return message.contentFlags.some(flag => flag.reporterUserId === userId);
}
//# sourceMappingURL=messageUtils.js.map