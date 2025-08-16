import { apiClient, ApiResponse, PaginatedResponse } from './client';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  profilePhotoURL?: string;
  createdAt: any;
  updatedAt: any;
  isProfilePublic: boolean;
  allowPhotoDownload: boolean;
  photoCount?: number;
  messageCount?: number;
}

export interface ProfileUpdateRequest {
  displayName?: string;
  isProfilePublic?: boolean;
  allowPhotoDownload?: boolean;
}

export interface UserListItem {
  uid: string;
  displayName: string;
  profilePhotoURL?: string;
  createdAt: any;
}

export interface SearchUsersParams {
  search?: string;
  page?: number;
  limit?: number;
}

export class UsersApiService {
  // Get current user's profile
  async getProfile(): Promise<UserProfile> {
    const response = await apiClient.get<UserProfile>('/users/profile');
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to get profile');
    }
    return response.data;
  }

  // Update current user's profile
  async updateProfile(updates: ProfileUpdateRequest): Promise<void> {
    const response = await apiClient.put('/users/profile', updates);
    if (!response.success) {
      throw new Error(response.message || 'Failed to update profile');
    }
  }

  // Upload profile photo
  async uploadProfilePhoto(photoURL: string): Promise<void> {
    const response = await apiClient.post('/users/profile/photo', { photoURL });
    if (!response.success) {
      throw new Error(response.message || 'Failed to upload profile photo');
    }
  }

  // Get user profile by ID
  async getUserProfile(userId: string): Promise<UserProfile> {
    const response = await apiClient.get<UserProfile>(`/users/${userId}`);
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to get user profile');
    }
    return response.data;
  }

  // Search/list users
  async searchUsers(params: SearchUsersParams = {}): Promise<PaginatedResponse<UserListItem>> {
    const queryParams = new URLSearchParams();
    
    if (params.search) queryParams.append('search', params.search);
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.limit) queryParams.append('limit', params.limit.toString());

    const url = `/users?${queryParams.toString()}`;
    const response = await apiClient.get<UserListItem[]>(url);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to search users');
    }

    return response as PaginatedResponse<UserListItem>;
  }
}

export const usersApi = new UsersApiService();