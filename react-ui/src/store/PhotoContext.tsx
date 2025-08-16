import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';

export interface Photo {
  id: string;
  userId: string;
  imageURL: string;
  thumbnailURL: string;
  caption: string;
  status: 'active' | 'deleted' | 'disabled';
  createdAt: Date;
  updatedAt: Date;
  width: number;
  height: number;
  fileSize: number;
}

interface PhotoState {
  userPhotos: Photo[];
  allPhotos: Photo[];
  loading: boolean;
  error: string | null;
}

interface PhotoContextType extends PhotoState {
  uploadPhoto: (imageUri: string, caption: string) => Promise<void>;
  deletePhoto: (photoId: string) => Promise<void>;
  loadUserPhotos: (userId: string) => Promise<void>;
  loadAllPhotos: () => Promise<void>;
  clearError: () => void;
}

const PhotoContext = createContext<PhotoContextType | undefined>(undefined);

interface PhotoProviderProps {
  children: ReactNode;
}

export const PhotoProvider: React.FC<PhotoProviderProps> = ({ children }) => {
  const [photoState, setPhotoState] = useState<PhotoState>({
    userPhotos: [],
    allPhotos: [],
    loading: false,
    error: null,
  });

  const setLoading = (loading: boolean) => {
    setPhotoState(prev => ({ ...prev, loading }));
  };

  const setError = (error: string | null) => {
    setPhotoState(prev => ({ ...prev, error }));
  };

  const setUserPhotos = (photos: Photo[]) => {
    setPhotoState(prev => ({ ...prev, userPhotos: photos }));
  };

  const setAllPhotos = (photos: Photo[]) => {
    setPhotoState(prev => ({ ...prev, allPhotos: photos }));
  };

  const uploadPhoto = useCallback(async (imageUri: string, caption: string) => {
    try {
      setLoading(true);
      setError(null);
      // TODO: Implement photo upload to Firebase Storage and Firestore
      console.log('Uploading photo:', { imageUri, caption });
      
      // Placeholder implementation
      throw new Error('Photo upload not yet implemented');
    } catch (error: any) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const deletePhoto = useCallback(async (photoId: string) => {
    try {
      setLoading(true);
      setError(null);
      // TODO: Implement photo deletion from Firebase
      console.log('Deleting photo:', photoId);
      
      // Placeholder implementation
      throw new Error('Photo deletion not yet implemented');
    } catch (error: any) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const loadUserPhotos = useCallback(async (userId: string) => {
    try {
      setLoading(true);
      setError(null);
      // TODO: Implement loading user photos from Firestore
      console.log('Loading user photos for:', userId);
      
      // Placeholder implementation
      setUserPhotos([]);
    } catch (error: any) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const loadAllPhotos = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      // TODO: Implement loading all photos from Firestore
      console.log('Loading all photos');
      
      // Placeholder implementation
      setAllPhotos([]);
    } catch (error: any) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value: PhotoContextType = {
    ...photoState,
    uploadPhoto,
    deletePhoto,
    loadUserPhotos,
    loadAllPhotos,
    clearError,
  };

  return <PhotoContext.Provider value={value}>{children}</PhotoContext.Provider>;
};

export const usePhoto = (): PhotoContextType => {
  const context = useContext(PhotoContext);
  if (context === undefined) {
    throw new Error('usePhoto must be used within a PhotoProvider');
  }
  return context;
};