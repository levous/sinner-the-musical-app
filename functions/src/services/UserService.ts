import * as admin from 'firebase-admin';
import { UserRecord } from 'firebase-admin/auth';
import { 
  IUserService, 
  UpdateUserProfileInput,
  NotFoundError,
  AuthorizationError,
  ServiceError
} from './types';
import { User } from '../types';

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
}