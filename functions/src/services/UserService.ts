import * as admin from 'firebase-admin';
import { UserRecord } from 'firebase-admin/auth';
import { 
  IUserService, 
  UpdateUserProfileInput,
  PaginationInput,
  NotFoundError,
  AuthorizationError,
  ServiceError
} from './types';
import { User, PaginatedResponse } from '../types';
import { convertTimestamps } from '../utils/firebaseUtils';

export class UserService implements IUserService {
  
  async getUserProfile(user: UserRecord): Promise<User> {
    try {
      const db = admin.firestore();
      const userDoc = await db.collection('users').doc(user.uid).get();
      
      if (!userDoc.exists) {
        throw new NotFoundError('User profile not found');
      }
      
      return userDoc.data() as User;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      console.error('Error fetching user profile:', error);
      throw new ServiceError('Failed to fetch user profile', 500);
    }
  }

  async updateUserProfile(user: UserRecord, updates: UpdateUserProfileInput): Promise<void> {
    try {
      const db = admin.firestore();
      const userRef = db.collection('users').doc(user.uid);
      
      // Validate update fields
      const validUpdates: any = {};
      if (updates.displayName !== undefined) {
        validUpdates.displayName = updates.displayName;
      }
      if (updates.isProfilePublic !== undefined) {
        validUpdates.isProfilePublic = updates.isProfilePublic;
      }
      if (updates.allowPhotoDownload !== undefined) {
        validUpdates.allowPhotoDownload = updates.allowPhotoDownload;
      }
      
      validUpdates.updatedAt = admin.firestore.FieldValue.serverTimestamp();
      
      await userRef.update(validUpdates);
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw new ServiceError('Failed to update user profile', 500);
    }
  }

  async getPublicProfile(userId: string): Promise<User> {
    try {
      const db = admin.firestore();
      const userDoc = await db.collection('users').doc(userId).get();
      
      if (!userDoc.exists) {
        throw new NotFoundError('User not found');
      }
      
      const user = userDoc.data() as User;
      
      if (!user.isProfilePublic) {
        throw new AuthorizationError('This profile is private');
      }
      
      return user;
    } catch (error) {
      if (error instanceof NotFoundError || error instanceof AuthorizationError) {
        throw error;
      }
      console.error('Error fetching public profile:', error);
      throw new ServiceError('Failed to fetch public profile', 500);
    }
  }

  async getUserByUid(uid: string): Promise<User> {
    try {
      const db = admin.firestore();
      const userDoc = await db.collection('users').doc(uid).get();
      
      if (!userDoc.exists) {
        throw new NotFoundError('User not found');
      }
      
      return userDoc.data() as User;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      console.error('Error fetching user by UID:', error);
      throw new ServiceError('Failed to fetch user', 500);
    }
  }

  async getAllUsers(pagination: PaginationInput, searchQuery?: string): Promise<PaginatedResponse<User>> {
    try {
      const db = admin.firestore();
      const { page = 1, limit = 20 } = pagination;
      
      const pageNum = Math.max(1, page);
      const limitNum = Math.min(50, Math.max(1, limit));
      const offset = (pageNum - 1) * limitNum;

      let query = db.collection('users')
        .where('status', '==', 'active')
        .where('isProfilePublic', '==', true);

      // Apply search filter if provided
      if (searchQuery && searchQuery.trim().length > 0) {
        const searchTerm = searchQuery.trim().toLowerCase();
        // Note: This is a simple search. For better search functionality, 
        // consider using Algolia or similar search service
        query = query.where('displayName', '>=', searchTerm)
                    .where('displayName', '<=', searchTerm + '\uf8ff');
      }

      const [snapshot, totalSnapshot] = await Promise.all([
        query
          .orderBy('displayName')
          .offset(offset)
          .limit(limitNum)
          .get(),
        query.count().get()
      ]);

      const users = snapshot.docs.map(doc => ({
        uid: doc.id,
        ...convertTimestamps(doc.data())
      })) as User[];

      const total = totalSnapshot.data().count;
      const totalPages = Math.ceil(total / limitNum);

      return {
        success: true,
        data: users,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages,
          hasNext: pageNum < totalPages,
          hasPrev: pageNum > 1
        }
      };
    } catch (error) {
      console.error('Error fetching all users:', error);
      throw new ServiceError('Failed to fetch users', 500);
    }
  }

  async searchUsers(searchQuery: string, pagination: PaginationInput): Promise<PaginatedResponse<User>> {
    try {
      if (!searchQuery || searchQuery.trim().length === 0) {
        return this.getAllUsers(pagination);
      }

      const db = admin.firestore();
      const { page = 1, limit = 20 } = pagination;
      
      const pageNum = Math.max(1, page);
      const limitNum = Math.min(50, Math.max(1, limit));
      const offset = (pageNum - 1) * limitNum;

      const searchTerm = searchQuery.trim().toLowerCase();

      // Search by display name and email
      const [displayNameSnapshot, emailSnapshot] = await Promise.all([
        db.collection('users')
          .where('status', '==', 'active')
          .where('isProfilePublic', '==', true)
          .where('displayName', '>=', searchTerm)
          .where('displayName', '<=', searchTerm + '\uf8ff')
          .orderBy('displayName')
          .limit(limitNum)
          .get(),
        db.collection('users')
          .where('status', '==', 'active')
          .where('isProfilePublic', '==', true)
          .where('email', '>=', searchTerm)
          .where('email', '<=', searchTerm + '\uf8ff')
          .orderBy('email')
          .limit(limitNum)
          .get()
      ]);

      // Combine results and remove duplicates
      const userMap = new Map();
      
      displayNameSnapshot.docs.forEach(doc => {
        const userData = {
          uid: doc.id,
          ...convertTimestamps(doc.data())
        } as User;
        userMap.set(doc.id, userData);
      });

      emailSnapshot.docs.forEach(doc => {
        if (!userMap.has(doc.id)) {
          const userData = {
            uid: doc.id,
            ...convertTimestamps(doc.data())
          } as User;
          userMap.set(doc.id, userData);
        }
      });

      const users = Array.from(userMap.values())
        .sort((a, b) => a.displayName.localeCompare(b.displayName))
        .slice(offset, offset + limitNum);

      const total = userMap.size;
      const totalPages = Math.ceil(total / limitNum);

      return {
        success: true,
        data: users,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages,
          hasNext: pageNum < totalPages,
          hasPrev: pageNum > 1
        }
      };
    } catch (error) {
      console.error('Error searching users:', error);
      throw new ServiceError('Failed to search users', 500);
    }
  }
}