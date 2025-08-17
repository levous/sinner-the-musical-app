import { UserRecord } from 'firebase-admin/auth';
import { User, Photo, ApiResponse, PaginatedResponse } from '../types';

// Service Error Types
export class ServiceError extends Error {
  constructor(message: string, public statusCode: number = 500) {
    super(message);
    this.name = 'ServiceError';
  }
}

export class ValidationError extends ServiceError {
  constructor(message: string) {
    super(message, 400);
    this.name = 'ValidationError';
  }
}

export class NotFoundError extends ServiceError {
  constructor(message: string) {
    super(message, 404);
    this.name = 'NotFoundError';
  }
}

export class AuthorizationError extends ServiceError {
  constructor(message: string) {
    super(message, 403);
    this.name = 'AuthorizationError';
  }
}

// Storage Service Types
export interface UploadImageInput {
  buffer: Buffer;
  userId: string;
  filename: string;
}

export interface UploadImageResult {
  imageURL: string;
  thumbnailURL: string;
  width: number;
  height: number;
  fileSize: number;
}

// User Service Types
export interface UpdateUserProfileInput {
  displayName?: string;
  isProfilePublic?: boolean;
  allowPhotoDownload?: boolean;
}

// Photo Service Types
export interface PhotoUploadBase64Input {
  caption?: string;
  imageData: string;
  fileName?: string;
  mimeType?: string;
}

export interface PhotoUploadMultipartInput {
  caption?: string;
  file: Express.Multer.File;
}

export interface PhotoCreateInput {
  caption: string;
  imageURL: string;
  thumbnailURL: string;
  width: number;
  height: number;
  fileSize: number;
}

export interface PhotoUpdateInput {
  caption: string;
}

export interface PaginationInput {
  page?: number;
  limit?: number;
}

// Service Result Types
export interface PhotoServiceResult {
  id: string;
  imageURL: string;
  thumbnailURL: string;
  width: number;
  height: number;
  fileSize: number;
}

// Service Interfaces
export interface IStorageService {
  uploadImage(input: UploadImageInput): Promise<UploadImageResult>;
  createThumbnail(buffer: Buffer): Promise<Buffer>;
  getPublicUrl(bucketName: string, filePath: string): Promise<string>;
  deleteFiles(imageURL: string, thumbnailURL: string): Promise<void>;
}

export interface IUserService {
  getUserProfile(user: UserRecord): Promise<User>;
  updateUserProfile(user: UserRecord, updates: UpdateUserProfileInput): Promise<void>;
  getPublicProfile(userId: string): Promise<User>;
}

export interface IPhotoService {
  uploadPhotoBase64(user: UserRecord, input: PhotoUploadBase64Input): Promise<ApiResponse<PhotoServiceResult>>;
  uploadPhotoMultipart(user: UserRecord, input: PhotoUploadMultipartInput): Promise<ApiResponse<PhotoServiceResult>>;
  createPhoto(user: UserRecord, input: PhotoCreateInput): Promise<ApiResponse<{ id: string }>>;
  getUserPhotos(user: UserRecord, pagination: PaginationInput): Promise<PaginatedResponse<Photo>>;
  getPublicPhotos(user: UserRecord | null, pagination: PaginationInput): Promise<PaginatedResponse<Photo>>;
  getPhotoById(photoId: string, user: UserRecord): Promise<ApiResponse<Photo>>;
  updatePhoto(photoId: string, user: UserRecord, updates: PhotoUpdateInput): Promise<ApiResponse>;
  deletePhoto(photoId: string, user: UserRecord): Promise<ApiResponse>;
  reportPhoto(photoId: string, user: UserRecord, reason: string, notes: string | null): Promise<ApiResponse>;
}