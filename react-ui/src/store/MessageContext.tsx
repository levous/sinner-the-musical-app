import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface UserMessage {
  id: string;
  userId: string;
  content: string;
  parentId: string | null;
  status: 'active' | 'deleted' | 'disabled';
  createdAt: Date;
  updatedAt: Date;
  replies: UserMessage[];
}

interface MessageState {
  messages: UserMessage[];
  loading: boolean;
  error: string | null;
}

interface MessageContextType extends MessageState {
  createMessage: (content: string, parentId?: string) => Promise<void>;
  updateMessage: (messageId: string, content: string) => Promise<void>;
  deleteMessage: (messageId: string) => Promise<void>;
  loadMessages: () => Promise<void>;
  reportMessage: (messageId: string, reason: string) => Promise<void>;
  clearError: () => void;
}

const MessageContext = createContext<MessageContextType | undefined>(undefined);

interface MessageProviderProps {
  children: ReactNode;
}

export const MessageProvider: React.FC<MessageProviderProps> = ({ children }) => {
  const [messageState, setMessageState] = useState<MessageState>({
    messages: [],
    loading: false,
    error: null,
  });

  const setLoading = (loading: boolean) => {
    setMessageState(prev => ({ ...prev, loading }));
  };

  const setError = (error: string | null) => {
    setMessageState(prev => ({ ...prev, error }));
  };

  const setMessages = (messages: UserMessage[]) => {
    setMessageState(prev => ({ ...prev, messages }));
  };

  const createMessage = async (content: string, parentId?: string) => {
    try {
      setLoading(true);
      setError(null);
      // TODO: Implement message creation in Firestore
      console.log('Creating message:', { content, parentId });
      
      // Placeholder implementation
      throw new Error('Message creation not yet implemented');
    } catch (error: any) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateMessage = async (messageId: string, content: string) => {
    try {
      setLoading(true);
      setError(null);
      // TODO: Implement message update in Firestore
      console.log('Updating message:', { messageId, content });
      
      // Placeholder implementation
      throw new Error('Message update not yet implemented');
    } catch (error: any) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const deleteMessage = async (messageId: string) => {
    try {
      setLoading(true);
      setError(null);
      // TODO: Implement message deletion in Firestore
      console.log('Deleting message:', messageId);
      
      // Placeholder implementation
      throw new Error('Message deletion not yet implemented');
    } catch (error: any) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async () => {
    try {
      setLoading(true);
      setError(null);
      // TODO: Implement loading messages from Firestore
      console.log('Loading messages');
      
      // Placeholder implementation
      setMessages([]);
    } catch (error: any) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const reportMessage = async (messageId: string, reason: string) => {
    try {
      setLoading(true);
      setError(null);
      // TODO: Implement message reporting
      console.log('Reporting message:', { messageId, reason });
      
      // Placeholder implementation
      throw new Error('Message reporting not yet implemented');
    } catch (error: any) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const clearError = () => {
    setError(null);
  };

  const value: MessageContextType = {
    ...messageState,
    createMessage,
    updateMessage,
    deleteMessage,
    loadMessages,
    reportMessage,
    clearError,
  };

  return <MessageContext.Provider value={value}>{children}</MessageContext.Provider>;
};

export const useMessage = (): MessageContextType => {
  const context = useContext(MessageContext);
  if (context === undefined) {
    throw new Error('useMessage must be used within a MessageProvider');
  }
  return context;
};