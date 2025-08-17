export interface User {
  uid: string;
  displayName: string;
  email: string;
  profilePhotoURL: string;
  role: 'user' | 'admin';
  status: 'active' | 'deleted' | 'disabled';
  createdAt: Date;
  updatedAt: Date;
  isProfilePublic: boolean;
  allowPhotoDownload: boolean;
}

export interface Photo {
  id: string;
  userId: string;
  userName: string;
  imageURL: string;
  thumbnailURL: string;
  caption: string;
  status: 'active' | 'deleted' | 'disabled';
  contentFlag: ContentReport[];
  createdAt: Date;
  updatedAt: Date;
  width: number;
  height: number;
  fileSize: number;
}

export interface UserMessage {
  id: string;
  userId: string;
  userName: string;
  content: string;
  parentId: string | null;
  status: 'active' | 'deleted' | 'disabled';
  contentFlag: ContentReport[];
  createdAt: Date;
  updatedAt: Date;
  replies: UserMessage[];
  // commented for now because we're only supporting two levels of depth
  // ancestorIds: string[]; // Optional: IDs of all ancestor messages for easier threading and retrieval
}

export interface ContentReport {
  reportedDate: Date;
  reportedByUserId: string;
  reportedByName: string;
  reviewStatus: 'pending' | 'accepted' | 'rejected';
  reviewedAt: Date | null;
  reviewedByUserId: string | null;
  reason: string;
  notes: string;
}

export interface Report {
  id: string;
  reportedContentId: string;
  contentType: 'photo' | 'userMessage';
  reporterUserId: string;
  reporterUserName: string;
  reason: string;
  status: 'pending' | 'accepted' | 'rejected';
  reviewedByUSerId: string | null;
  reviewedAt: Date | null;
  reportedAt: Date;
  notes: string;
}

// Version for tracking compatibility
export const SHARED_TYPES_VERSION = '1.0.0';