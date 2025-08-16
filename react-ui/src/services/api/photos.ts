import { apiClient, ApiResponse, PaginatedResponse } from './client';

export interface Photo {
  id: string;
  userId: string;
  imageURL: string;
  thumbnailURL?: string;
  caption: string;
  status: 'active' | 'deleted' | 'disabled';
  createdAt: any;
  updatedAt: any;
  width?: number;
  height?: number;
  fileSize?: number;
  author?: {
    uid: string;
    displayName: string;
    profilePhotoURL?: string;
  };
}

export interface PhotoUploadRequest {
  caption: string;
  imageURL: string;
  thumbnailURL?: string;
  width?: number;
  height?: number;
  fileSize?: number;
}

export interface PhotoUpdateRequest {
  caption: string;
}

export interface ReportRequest {
  reason: string;
  notes?: string;
}

export interface PhotoListParams {
  page?: number;
  limit?: number;
}

export class PhotosApiService {
  // Upload new photo
  async uploadPhoto(data: PhotoUploadRequest): Promise<{ id: string }> {
    const response = await apiClient.post<{ id: string }>('/photos', data);
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to upload photo');
    }
    return response.data;
  }

  // Get user's own photos
  async getUserPhotos(params: PhotoListParams = {}): Promise<PaginatedResponse<Photo>> {
    const queryParams = new URLSearchParams();
    
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.limit) queryParams.append('limit', params.limit.toString());

    const url = `/photos?${queryParams.toString()}`;
    const response = await apiClient.get<Photo[]>(url);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to get photos');
    }

    return response as PaginatedResponse<Photo>;
  }

  // Get all public photos (photo wall)
  async getAllPhotos(params: PhotoListParams = {}): Promise<PaginatedResponse<Photo>> {
    const queryParams = new URLSearchParams();
    
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.limit) queryParams.append('limit', params.limit.toString());

    const url = `/photos/all?${queryParams.toString()}`;
    const response = await apiClient.get<Photo[]>(url);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to get photos');
    }

    return response as PaginatedResponse<Photo>;
  }

  // Get specific photo details
  async getPhoto(photoId: string): Promise<Photo> {
    const response = await apiClient.get<Photo>(`/photos/${photoId}`);
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to get photo');
    }
    return response.data;
  }

  // Update photo caption
  async updatePhoto(photoId: string, data: PhotoUpdateRequest): Promise<void> {
    const response = await apiClient.put(`/photos/${photoId}`, data);
    if (!response.success) {
      throw new Error(response.message || 'Failed to update photo');
    }
  }

  // Delete photo
  async deletePhoto(photoId: string): Promise<void> {
    const response = await apiClient.delete(`/photos/${photoId}`);
    if (!response.success) {
      throw new Error(response.message || 'Failed to delete photo');
    }
  }

  // Report photo
  async reportPhoto(photoId: string, data: ReportRequest): Promise<void> {
    const response = await apiClient.post(`/photos/${photoId}/report`, data);
    if (!response.success) {
      throw new Error(response.message || 'Failed to report photo');
    }
  }
}

export const photosApi = new PhotosApiService();