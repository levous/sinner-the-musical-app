import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Alert } from 'react-native';
import { auth_instance } from '../services/firebase/config';
import { getUserProfile } from '../services/firebase/auth';
import { apiClient } from '../services/api/client';
import { User, AuthState } from '../types';

interface AuthContextType extends AuthState {
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName: string) => Promise<void>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  sendEmailVerification: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    loading: true,
    error: null,
  });

  const setLoading = (loading: boolean) => {
    setAuthState(prev => ({ ...prev, loading }));
  };

  const setError = (error: string | null) => {
    setAuthState(prev => ({ ...prev, error }));
  };

  const setUser = (user: User | null) => {
    setAuthState(prev => ({ ...prev, user }));
  };

  const refreshUser = async () => {
    const firebaseUser = auth_instance.currentUser;
    if (firebaseUser) {
      try {
        const userProfile = await getUserProfile(firebaseUser.uid);
        setUser(userProfile);
      } catch (error) {
        console.error('Error refreshing user:', error);
        setError('Failed to refresh user profile');
      }
    } else {
      setUser(null);
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      setLoading(true);
      setError(null);
      await auth_instance.signInWithEmailAndPassword(email, password);
    } catch (error: any) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email: string, password: string, displayName: string) => {
    try {
      setLoading(true);
      setError(null);
      const userCredential = await auth_instance.createUserWithEmailAndPassword(email, password);
      await userCredential.user.updateProfile({ displayName });
      await userCredential.user.sendEmailVerification();
    } catch (error: any) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      setLoading(true);
      setError(null);
      await auth_instance.signOut();
    } catch (error: any) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const sendPasswordReset = async (email: string) => {
    try {
      setError(null);
      await auth_instance.sendPasswordResetEmail(email);
    } catch (error: any) {
      setError(error.message);
      throw error;
    }
  };

  const sendEmailVerification = async () => {
    try {
      setError(null);
      const user = auth_instance.currentUser;
      if (user) {
        await user.sendEmailVerification();
      }
    } catch (error: any) {
      setError(error.message);
      throw error;
    }
  };

  useEffect(() => {
    const unsubscribe = auth_instance.onAuthStateChanged(async (firebaseUser: any) => {
      setLoading(true);
      if (firebaseUser) {
        try {
          const userProfile = await getUserProfile(firebaseUser.uid);
          setUser(userProfile);
        } catch (error) {
          console.error('Error loading user profile:', error);
          setError('Failed to load user profile');
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    // Set up auth failure callback for API client
    const handleAuthFailure = () => {
      Alert.alert(
        'Authentication Needed',
        'Your session has expired. Please sign in again.',
        [
          {
            text: 'OK',
            onPress: async () => {
              try {
                await auth_instance.signOut();
              } catch (error) {
                console.error('Error signing out:', error);
              }
            },
          },
        ]
      );
    };

    apiClient.setAuthFailureCallback(handleAuthFailure);

    return unsubscribe;
  }, []);

  const value: AuthContextType = {
    ...authState,
    signIn,
    signUp,
    signOut,
    sendPasswordReset,
    sendEmailVerification,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};