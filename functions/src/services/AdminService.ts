import * as admin from 'firebase-admin';
import { UserRecord } from 'firebase-admin/auth';
import { 
  IAdminService,
  AdminReportFilters,
  AdminUserFilters,
  AdminActivityFilters,
  ReportReviewInput,
  UserStatusUpdateInput,
  ContentDeleteInput,
  AdminActivity,
  Report,
  PaginationInput,
  ValidationError,
  NotFoundError,
  ServiceError
} from './types';
import { User, UserMessage, Photo, ApiResponse, PaginatedResponse } from '../types';
import { convertTimestamps } from '../utils/firebaseUtils';
import { findAndUpdateMessage } from '../utils/messageUtils';

export class AdminService implements IAdminService {
  
  async getContentReports(filters: AdminReportFilters, pagination: PaginationInput): Promise<PaginatedResponse<Report>> {
    try {
      const { page = 1, limit = 20 } = pagination;
      
      let query: admin.firestore.Query = admin.firestore().collection('contentReports');
      let countQuery: admin.firestore.Query = admin.firestore().collection('contentReports');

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
      const reports = snapshot.docs.map(doc => ({
        id: doc.id,
        ...convertTimestamps(doc.data())
      })) as Report[];
      
    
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
    } catch (error) {
      console.error('Error getting reports:', error);
      throw new ServiceError('Failed to retrieve reports');
    }
  }

  async reviewReport(reportId: string, adminUser: UserRecord, input: ReportReviewInput): Promise<ApiResponse<any>> {
    try {
      const { action, notes } = input;
      
      const batch = admin.firestore().batch();
      
      // Get the report
      const reportRef = admin.firestore().collection('contentReports').doc(reportId);
      const reportDoc = await reportRef.get();
      
      if (!reportDoc.exists) {
        throw new NotFoundError('Report not found');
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
        if (reportData?.contentType === 'photo') {
          const photoRef = admin.firestore().collection('photos').doc(reportData.reportedContentId);
          const photoDoc = await photoRef.get();
          
          if (photoDoc.exists) {
            const photoData = photoDoc.data();
            let contentFlags = photoData?.contentFlags || [];
            
            // Update the specific report in contentFlag array
            contentFlags = contentFlags.map((flag: any) => {
              if (flag.id === reportId) {
                return {
                  ...flag,
                  reviewStatus: action === 'accept' ? 'accepted' : 'rejected',
                  reviewedAt: new Date(),
                  reviewedByUserId: adminUser.uid
                };
              }
              return flag;
            });
            
            const updateData: any = {
              contentFlags: contentFlags,
              updatedAt: new Date()
            };
            
            // If accepted, disable the content
            if (action === 'accept') {
              updateData.status = 'disabled';
            }
            
            batch.update(photoRef, updateData);
          }
        } else if (reportData?.contentType === 'userMessage') {
          // Handle user messages using shared utility
          const updateData: any = {};
          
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

          await findAndUpdateMessage({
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
    } catch (error) {
      if (error instanceof ServiceError) {
        throw error;
      }
      console.error('Error reviewing report:', error);
      throw new ServiceError('Failed to review report');
    }
  }

  async getUsers(filters: AdminUserFilters, pagination: PaginationInput): Promise<PaginatedResponse<User>> {
    try {
      const { page = 1, limit = 20 } = pagination;
      
      let query: admin.firestore.Query = admin.firestore().collection('users');
      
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
      let users = snapshot.docs.map(doc => ({
        id: doc.id,
        ...convertTimestamps(doc.data())
      })) as User[];
      
      // Client-side search filter if provided
      if (filters.search && typeof filters.search === 'string') {
        const searchLower = filters.search.toLowerCase();
        users = users.filter(user => 
          user.displayName?.toLowerCase().includes(searchLower) ||
          user.email?.toLowerCase().includes(searchLower)
        );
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
    } catch (error) {
      console.error('Error getting users:', error);
      throw new ServiceError('Failed to retrieve users');
    }
  }

  async updateUserStatus(userId: string, adminUser: UserRecord, input: UserStatusUpdateInput): Promise<ApiResponse<any>> {
    try {
      const { status, reason } = input;
      
      // Prevent admins from disabling themselves
      if (userId === adminUser.uid && status === 'disabled') {
        throw new ValidationError('Cannot disable your own account');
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
    } catch (error) {
      if (error instanceof ServiceError) {
        throw error;
      }
      console.error('Error updating user status:', error);
      throw new ServiceError('Failed to update user status');
    }
  }

  async deleteContent(
    contentType: 'photo' | 'userMessage',
    contentId: string,
    adminUser: UserRecord,
    input: ContentDeleteInput
  ): Promise<ApiResponse<any>> {
    try {
      const { reason } = input;
      
      if (!['photo', 'userMessage'].includes(contentType)) {
        throw new ValidationError('Invalid content type. Must be "photo" or "userMessage"');
      }
      
      const batch = admin.firestore().batch();
      
      // Update content status to deleted
      const collection = contentType === 'photo' ? 'photos' : 'userMessages';
      const contentRef = admin.firestore().collection(collection).doc(contentId);
      
      const contentDoc = await contentRef.get();
      if (!contentDoc.exists) {
        throw new NotFoundError('Content not found');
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
    } catch (error) {
      if (error instanceof ServiceError) {
        throw error;
      }
      console.error('Error deleting content:', error);
      throw new ServiceError('Failed to delete content');
    }
  }

  async getAdminActivity(filters: AdminActivityFilters, pagination: PaginationInput): Promise<PaginatedResponse<AdminActivity>> {
    try {
      const { page = 1, limit = 20 } = pagination;
      
      let query: admin.firestore.Query = admin.firestore().collection('adminActivity');
      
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
      const activities = snapshot.docs.map(doc => ({
        id: doc.id,
        ...convertTimestamps(doc.data())
      })) as AdminActivity[];
      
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
    } catch (error) {
      console.error('Error getting admin activity:', error);
      throw new ServiceError('Failed to retrieve admin activity');
    }
  }

  // Helper method to log admin activities
  private async logAdminActivity(
    adminUser: UserRecord,
    action: string,
    targetType: string,
    targetId: string,
    details: Record<string, any>,
    batch?: admin.firestore.WriteBatch
  ): Promise<void> {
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
    } else {
      await activityRef.set(activityData);
    }
  }
}