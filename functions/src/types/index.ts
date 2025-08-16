export interface User {
  uid: string;
  displayName: string;
  email: string;
  profilePhotoURL: string;
  role: 'user' | 'admin';
  status: 'active' | 'deleted' | 'disabled';
  createdAt: FirebaseFirestore.Timestamp;
  updatedAt: FirebaseFirestore.Timestamp;
  isProfilePublic: boolean;
  allowPhotoDownload: boolean;
}

export interface Photo {
  id: string;
  photoId: string;
  userId: string;
  imageURL: string;
  thumbnailURL: string;
  caption: string;
  status: 'active' | 'deleted' | 'disabled';
  createdAt: FirebaseFirestore.Timestamp;
  updatedAt: FirebaseFirestore.Timestamp;
  width: number;
  height: number;
  fileSize: number;
  contentFlag?: any[];
}

export interface PhotoResponse extends Photo {
  author: {
    uid: string;
    displayName: string;
    profilePhotoURL: string;
  };
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}
