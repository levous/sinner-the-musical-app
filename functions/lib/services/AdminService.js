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
exports.AdminService = void 0;
const admin = __importStar(require("firebase-admin"));
const types_1 = require("./types");
const firebaseUtils_1 = require("../utils/firebaseUtils");
const messageUtils_1 = require("../utils/messageUtils");
class AdminService {
    async getContentReports(filters, pagination) {
        try {
            const { page = 1, limit = 20 } = pagination;
            let query = admin.firestore().collection('contentReports');
            let countQuery = admin.firestore().collection('contentReports');
            if (filters.status) {
                query = query.where('status', '==', filters.status);
                countQuery = countQuery.where('status', '==', filters.status);
            }
            if (filters.contentType) {
                query = query.where('contentType', '==', filters.contentType);
                countQuery = countQuery.where('contentType', '==', filters.contentType);
            }
            // Order by report date descending
            query = query.orderBy('reportedAt', 'desc');
            // Pagination
            const offset = (Number(page) - 1) * Number(limit);
            query = query.offset(offset).limit(Number(limit));
            const snapshot = await query.get();
            const reports = snapshot.docs.map(doc => (Object.assign({ id: doc.id }, (0, firebaseUtils_1.convertTimestamps)(doc.data()))));
            const totalSnapshot = await countQuery.get();
            const total = totalSnapshot.size;
            return {
                success: true,
                data: reports,
                pagination: {
                    page: Number(page),
                    limit: Number(limit),
                    total,
                    totalPages: Math.ceil(total / Number(limit)),
                    hasNext: offset + Number(limit) < total,
                    hasPrev: Number(page) > 1
                }
            };
        }
        catch (error) {
            console.error('Error getting reports:', error);
            throw new types_1.ServiceError('Failed to retrieve reports');
        }
    }
    async reviewReport(reportId, adminUser, input) {
        try {
            const { action, notes } = input;
            const batch = admin.firestore().batch();
            // Get the report
            const reportRef = admin.firestore().collection('contentReports').doc(reportId);
            const reportDoc = await reportRef.get();
            if (!reportDoc.exists) {
                throw new types_1.NotFoundError('Report not found');
            }
            const reportData = reportDoc.data();
            // Update report status
            batch.update(reportRef, {
                reviewStatus: action === 'accept' ? 'accepted' : 'rejected',
                reviewedAt: new Date(),
                reviewedByUserId: adminUser.uid,
                notes: notes || ''
            });
            if (action === 'accept') {
                // Update content with report review status
                if ((reportData === null || reportData === void 0 ? void 0 : reportData.contentType) === 'photo') {
                    const photoRef = admin.firestore().collection('photos').doc(reportData.reportedContentId);
                    const photoDoc = await photoRef.get();
                    if (photoDoc.exists) {
                        const photoData = photoDoc.data();
                        let contentFlags = (photoData === null || photoData === void 0 ? void 0 : photoData.contentFlags) || [];
                        // Update the specific report in contentFlag array
                        contentFlags = contentFlags.map((flag) => {
                            if (flag.id === reportId) {
                                return Object.assign(Object.assign({}, flag), { reviewStatus: action === 'accept' ? 'accepted' : 'rejected', reviewedAt: new Date(), reviewedByUserId: adminUser.uid });
                            }
                            return flag;
                        });
                        const updateData = {
                            contentFlags: contentFlags,
                            updatedAt: new Date()
                        };
                        // If accepted, disable the content
                        if (action === 'accept') {
                            updateData.status = 'disabled';
                        }
                        batch.update(photoRef, updateData);
                    }
                }
                else if ((reportData === null || reportData === void 0 ? void 0 : reportData.contentType) === 'userMessage') {
                    // Handle user messages using shared utility
                    const updateData = {};
                    // If accepted, disable the content
                    if (action === 'accept') {
                        updateData.status = 'disabled';
                        updateData.moderatedAt = new Date();
                        updateData.moderatedBy = adminUser.uid;
                    }
                    // Update the content flags to mark this report as reviewed
                    const reviewedFlag = {
                        id: reportId,
                        reviewStatus: action === 'accept' ? 'accepted' : 'rejected',
                        reviewedAt: new Date(),
                        reviewedByUserId: adminUser.uid
                    };
                    await (0, messageUtils_1.findAndUpdateMessage)({
                        messageId: reportData.reportedContentId,
                        parentId: reportData.reportedContentParentId,
                        updateData,
                        batch,
                        arrayFieldUpdates: [{
                                fieldName: 'contentFlags',
                                operation: 'add',
                                value: reviewedFlag
                            }]
                    });
                }
            }
            await batch.commit();
            return {
                success: true,
                message: `Report ${action}ed successfully`,
                data: {
                    reportId,
                    action,
                    status: action === 'accept' ? 'accepted' : 'rejected'
                }
            };
        }
        catch (error) {
            if (error instanceof types_1.ServiceError) {
                throw error;
            }
            console.error('Error reviewing report:', error);
            throw new types_1.ServiceError('Failed to review report');
        }
    }
    async getUsers(filters, pagination) {
        try {
            const { page = 1, limit = 20 } = pagination;
            let query = admin.firestore().collection('users');
            if (filters.status) {
                query = query.where('status', '==', filters.status);
            }
            if (filters.role) {
                query = query.where('role', '==', filters.role);
            }
            // Order by creation date
            query = query.orderBy('createdAt', 'desc');
            // Pagination
            const offset = (Number(page) - 1) * Number(limit);
            query = query.offset(offset).limit(Number(limit));
            const snapshot = await query.get();
            let users = snapshot.docs.map(doc => (Object.assign({ id: doc.id }, (0, firebaseUtils_1.convertTimestamps)(doc.data()))));
            // Client-side search filter if provided
            if (filters.search && typeof filters.search === 'string') {
                const searchLower = filters.search.toLowerCase();
                users = users.filter(user => {
                    var _a, _b;
                    return ((_a = user.displayName) === null || _a === void 0 ? void 0 : _a.toLowerCase().includes(searchLower)) ||
                        ((_b = user.email) === null || _b === void 0 ? void 0 : _b.toLowerCase().includes(searchLower));
                });
            }
            return {
                success: true,
                data: users,
                pagination: {
                    page: Number(page),
                    limit: Number(limit),
                    total: users.length,
                    totalPages: Math.ceil(users.length / Number(limit)),
                    hasNext: offset + Number(limit) < users.length,
                    hasPrev: Number(page) > 1
                }
            };
        }
        catch (error) {
            console.error('Error getting users:', error);
            throw new types_1.ServiceError('Failed to retrieve users');
        }
    }
    async updateUserStatus(userId, adminUser, input) {
        try {
            const { status, reason } = input;
            // Prevent admins from disabling themselves
            if (userId === adminUser.uid && status === 'disabled') {
                throw new types_1.ValidationError('Cannot disable your own account');
            }
            const batch = admin.firestore().batch();
            // Update user status
            const userRef = admin.firestore().collection('users').doc(userId);
            batch.update(userRef, {
                status,
                moderatedAt: new Date(),
                moderatedBy: adminUser.uid,
                moderationReason: reason || ''
            });
            // Log admin activity
            await this.logAdminActivity(adminUser, 'update_user_status', 'user', userId, {
                newStatus: status,
                reason: reason || ''
            }, batch);
            await batch.commit();
            return {
                success: true,
                message: `User status updated to ${status}`,
                data: {
                    userId,
                    status
                }
            };
        }
        catch (error) {
            if (error instanceof types_1.ServiceError) {
                throw error;
            }
            console.error('Error updating user status:', error);
            throw new types_1.ServiceError('Failed to update user status');
        }
    }
    async deleteContent(contentType, contentId, adminUser, input) {
        try {
            const { reason } = input;
            if (!['photo', 'userMessage'].includes(contentType)) {
                throw new types_1.ValidationError('Invalid content type. Must be "photo" or "userMessage"');
            }
            const batch = admin.firestore().batch();
            // Update content status to deleted
            const collection = contentType === 'photo' ? 'photos' : 'userMessages';
            const contentRef = admin.firestore().collection(collection).doc(contentId);
            const contentDoc = await contentRef.get();
            if (!contentDoc.exists) {
                throw new types_1.NotFoundError('Content not found');
            }
            batch.update(contentRef, {
                status: 'deleted',
                moderatedAt: new Date(),
                moderatedBy: adminUser.uid,
                moderationReason: reason || ''
            });
            // Log admin activity
            await this.logAdminActivity(adminUser, 'delete_content', contentType, contentId, {
                reason: reason || ''
            }, batch);
            await batch.commit();
            return {
                success: true,
                message: `${contentType} deleted successfully`,
                data: {
                    contentType,
                    contentId,
                    status: 'deleted'
                }
            };
        }
        catch (error) {
            if (error instanceof types_1.ServiceError) {
                throw error;
            }
            console.error('Error deleting content:', error);
            throw new types_1.ServiceError('Failed to delete content');
        }
    }
    async getAdminActivity(filters, pagination) {
        try {
            const { page = 1, limit = 20 } = pagination;
            let query = admin.firestore().collection('adminActivity');
            if (filters.adminId) {
                query = query.where('adminId', '==', filters.adminId);
            }
            if (filters.action) {
                query = query.where('action', '==', filters.action);
            }
            // Order by timestamp descending
            query = query.orderBy('timestamp', 'desc');
            // Pagination
            const offset = (Number(page) - 1) * Number(limit);
            query = query.offset(offset).limit(Number(limit));
            const snapshot = await query.get();
            const activities = snapshot.docs.map(doc => (Object.assign({ id: doc.id }, (0, firebaseUtils_1.convertTimestamps)(doc.data()))));
            return {
                success: true,
                data: activities,
                pagination: {
                    page: Number(page),
                    limit: Number(limit),
                    total: activities.length,
                    totalPages: Math.ceil(activities.length / Number(limit)),
                    hasNext: offset + Number(limit) < activities.length,
                    hasPrev: Number(page) > 1
                }
            };
        }
        catch (error) {
            console.error('Error getting admin activity:', error);
            throw new types_1.ServiceError('Failed to retrieve admin activity');
        }
    }
    // Helper method to log admin activities
    async logAdminActivity(adminUser, action, targetType, targetId, details, batch) {
        const activityRef = admin.firestore().collection('adminActivity').doc();
        const activityData = {
            adminId: adminUser.uid,
            adminEmail: adminUser.email,
            action,
            targetType,
            targetId,
            details,
            timestamp: new Date()
        };
        if (batch) {
            batch.set(activityRef, activityData);
        }
        else {
            await activityRef.set(activityData);
        }
    }
}
exports.AdminService = AdminService;
//# sourceMappingURL=AdminService.js.map