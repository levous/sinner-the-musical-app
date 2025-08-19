import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Photo } from '../types';

// Auth Stack Navigation Types
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
};

export type LoginScreenNavigationProp = NativeStackNavigationProp<AuthStackParamList, 'Login'>;
export type RegisterScreenNavigationProp = NativeStackNavigationProp<AuthStackParamList, 'Register'>;
export type ForgotPasswordScreenNavigationProp = NativeStackNavigationProp<AuthStackParamList, 'ForgotPassword'>;

// Main Tab Navigation Types
export type MainTabParamList = {
  Photos: undefined;
  Messages: undefined;
  Profile: undefined;
};

// Photo Stack Navigation Types
export type PhotosStackParamList = {
  PhotoWall: undefined;
  PhotoUpload: undefined;
  PhotoDetail: { photoId: string; photo: Photo };
};

export type PhotoWallNavigationProp = NativeStackNavigationProp<PhotosStackParamList, 'PhotoWall'>;

// Message Stack Navigation Types
export type MessagesStackParamList = {
  MessageForum: undefined;
  MessageDetail: { messageId: string; focusReply?: boolean };
};

export type MessageForumNavigationProp = NativeStackNavigationProp<MessagesStackParamList, 'MessageForum'>;
export type MessageDetailNavigationProp = NativeStackNavigationProp<MessagesStackParamList, 'MessageDetail'>;

// Profile Stack Navigation Types
export type ProfileStackParamList = {
  Profile: undefined;
  ProfileEdit: undefined;
};

// Combined Root Navigation Types
export type RootStackParamList = AuthStackParamList & MainTabParamList & PhotosStackParamList & MessagesStackParamList & ProfileStackParamList;