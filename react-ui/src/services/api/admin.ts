import { apiClient } from './client';
import { Report, ApiResponse, PaginatedResponse, User } from '../../types';
import { ReportReviewRequest, UserStatusUpdateRequest, ContentDeleteRequest, AdminActivity } from '../../types/admin';

// Use Report as ContentReport for admin API
export type ContentReport = Report;

// Use User as AdminUser for admin API
export type AdminUser = User;

class AdminApiService {
  // Reports management
  async getContentReports(params: {
    page?: number;
    limit?: number;
    status?: 'pending' | 'accepted' | 'rejected';
    contentType?: 'photo' | 'userMessage';
  } = {}): Promise<PaginatedResponse<ContentReport>> {
    const queryParams = new URLSearchParams();
    
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.status) queryParams.append('status', params.status);
    if (params.contentType) queryParams.append('contentType', params.contentType);
    console.log('getContentReports req:', `/admin/content-reports?${queryParams.toString()}`);
    const response = await apiClient.get(`/admin/content-reports?${queryParams.toString()}`);
    console.log('getContentReports resp:', response);
    return response;
  }

  async reviewReport(reportId: string, request: ReportReviewRequest): Promise<ApiResponse<any>> {
    const response = await apiClient.post(`/admin/content-reports/${reportId}/review`, request);
    return response.data;
  }

  // User management
  async getUsers(params: {
    page?: number;
    limit?: number;
    status?: 'active' | 'disabled' | 'deleted';
    role?: 'user' | 'admin';
    search?: string;
  } = {}): Promise<PaginatedResponse<User>> {
    const queryParams = new URLSearchParams();
    
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.status) queryParams.append('status', params.status);
    if (params.role) queryParams.append('role', params.role);
    if (params.search) queryParams.append('search', params.search);
    
    const response = await apiClient.get(`/admin/users?${queryParams.toString()}`);
    return response.data;
  }

  async updateUserStatus(userId: string, request: UserStatusUpdateRequest): Promise<ApiResponse<any>> {
    const response = await apiClient.put(`/admin/users/${userId}/status`, request);
    return response.data;
  }

  // Content management
  async deleteContent(
    contentType: 'photo' | 'userMessage',
    contentId: string,
    request: ContentDeleteRequest = {}
  ): Promise<ApiResponse<any>> {
    const response = await apiClient.delete(`/admin/content/${contentType}/${contentId}`, {
      data: request
    });
    return response.data;
  }

  // Admin activity
  async getAdminActivity(params: {
    page?: number;
    limit?: number;
    adminId?: string;
    action?: string;
  } = {}): Promise<PaginatedResponse<AdminActivity>> {
    const queryParams = new URLSearchParams();
    
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.adminId) queryParams.append('adminId', params.adminId);
    if (params.action) queryParams.append('action', params.action);
    
    const response = await apiClient.get(`/admin/activity?${queryParams.toString()}`);
    return response.data;
  }

  // Check if current user is admin
  async checkAdminStatus(): Promise<boolean> {
    try {
      // Try to access admin reports endpoint - if it returns 403, user is not admin
      await this.getContentReports({ limit: 1 });
      return true;
    } catch (error: any) {
      console.log('checkAdminStatus error:', error);
      console.log('checkAdminStatus error response: code', error.response);
      if (error.statusCode === 403) {
        return false;
      }
      throw error;
    }
  }
}

export const adminApi = new AdminApiService();