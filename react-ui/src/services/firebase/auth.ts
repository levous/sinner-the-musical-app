import { auth_instance, firestore_instance } from './config';
import { collection, query, where, getDocs } from '@react-native-firebase/firestore';
import { User } from '../../types';

export const signInWithEmail = async (email: string, password: string) => {
  try {
    const userCredential = await auth_instance.signInWithEmailAndPassword(email, password);
    return userCredential.user;
  } catch (error) {
    console.error('Sign in error:', error);
    throw error;
  }
};

export const signUpWithEmail = async (email: string, password: string, displayName: string) => {
  try {
    const userCredential = await auth_instance.createUserWithEmailAndPassword(email, password);
    const user = userCredential.user;
    
    // Update the user's display name
    await user.updateProfile({
      displayName: displayName,
    });

    // Send email verification
    await user.sendEmailVerification();
    
    return user;
  } catch (error) {
    console.error('Sign up error:', error);
    throw error;
  }
};

export const signOut = async () => {
  try {
    await auth_instance.signOut();
  } catch (error) {
    console.error('Sign out error:', error);
    throw error;
  }
};

export const sendPasswordResetEmail = async (email: string) => {
  try {
    await auth_instance.sendPasswordResetEmail(email);
  } catch (error) {
    console.error('Password reset error:', error);
    throw error;
  }
};

export const sendEmailVerification = async () => {
  try {
    const user = auth_instance.currentUser;
    if (user) {
      await user.sendEmailVerification();
    }
  } catch (error) {
    console.error('Email verification error:', error);
    throw error;
  }
};

export const getCurrentUser = () => {
  return auth_instance.currentUser;
};

export const getUserProfile = async (uid: string): Promise<User | null> => {
  try {

    const userDoc = await firestore_instance.collection('users').doc(uid).get();
    if (userDoc.exists) {
      const data = userDoc.data();
      return {
        uid: uid,
        ...data,
        createdAt: data?.createdAt?.toDate(),
        updatedAt: data?.updatedAt?.toDate(),
      } as User;
    }
    return null;
  } catch (error) {
    console.error('Get user profile error:', error);
    throw error;
  }
};

export const updateUserProfile = async (uid: string, updates: Partial<User>) => {
  try {
    await firestore_instance.collection('users').doc(uid).update({
      ...updates,
      updatedAt: firestore_instance.FieldValue.serverTimestamp(),
    });
  } catch (error) {
    console.error('Update user profile error:', error);
    throw error;
  }
};