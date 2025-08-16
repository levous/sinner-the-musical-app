import React from 'react';
import { AuthProvider } from './AuthContext';
import { PhotoProvider } from './PhotoContext';
import { MessageProvider } from './MessageContext';

interface AppProviderProps {
  children: React.ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  return (
    <AuthProvider>
      <PhotoProvider>
        <MessageProvider>
          {children}
        </MessageProvider>
      </PhotoProvider>
    </AuthProvider>
  );
};