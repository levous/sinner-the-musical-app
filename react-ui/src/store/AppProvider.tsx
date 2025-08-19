import React from 'react';
import { AuthProvider } from './AuthContext';
import { PhotoProvider } from './PhotoContext';
import { MessageProvider } from './MessageContext';
import { AdminProvider } from './AdminContext';
import { ThemeProvider } from '../theme/ThemeProvider';

interface AppProviderProps {
  children: React.ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AdminProvider>
          <PhotoProvider>
            <MessageProvider>
              {children}
            </MessageProvider>
          </PhotoProvider>
        </AdminProvider>
      </AuthProvider>
    </ThemeProvider>
  );
};