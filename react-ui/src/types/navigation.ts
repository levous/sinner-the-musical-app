import { NativeStackNavigationProp } from '@react-navigation/native-stack';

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
  PhotoWall: undefined;
  Forum: undefined;
  Profile: undefined;
};

// Photo Stack Navigation Types
export type PhotoStackParamList = {
  PhotoWall: undefined;
  PhotoUpload: undefined;
  PhotoDetail: {
    photoId: string;
    photo?: any;
  };
};

// Profile Stack Navigation Types
export type ProfileStackParamList = {
  Profile: undefined;
  ProfileEdit: undefined;
};

// Combined Root Navigation Types
export type RootStackParamList = AuthStackParamList & MainTabParamList & PhotoStackParamList & ProfileStackParamList;