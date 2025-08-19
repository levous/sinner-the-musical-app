import { apiClient } from './client';
import { UserMessage, PaginatedResponse, ApiResponse } from '../../types';

export interface CreateMessageRequest {
  content: string;
}

export interface UpdateMessageRequest {
  content: string;
}

export interface ReplyToMessageRequest {
  content: string;
}

export interface ReportMessageRequest {
  parentId?: string;
  reason: string;
  notes?: string;
}

export interface MessagesApiResponse extends PaginatedResponse<UserMessage> {}

class MessagesApiService {
  // Get all messages with pagination
  async getAllMessages(page = 1, limit = 20): Promise<MessagesApiResponse> {
    const response = await apiClient.get('/messages', {
      params: { page, limit }
    });
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch messages');
    }
    
    const messagesResponse = response as MessagesApiResponse;
    return messagesResponse;
  }

  // Get specific message with replies
  async getMessageById(messageId: string): Promise<ApiResponse<UserMessage>> {
    const response = await apiClient.get(`/messages/${messageId}`);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch message');
    }
    
    return response;
  }

  // Create new message
  async createMessage(data: CreateMessageRequest): Promise<ApiResponse<{ id: string }>> {
    const response = await apiClient.post('/messages', data);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to create message');
    }
    
    return response;
  }

  // Update message (author only)
  async updateMessage(messageId: string, data: UpdateMessageRequest): Promise<ApiResponse> {
    const response = await apiClient.put(`/messages/${messageId}`, data);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to update message');
    }
    
    return response;
  }

  // Delete message (author only)
  async deleteMessage(messageId: string): Promise<ApiResponse> {
    const response = await apiClient.delete(`/messages/${messageId}`);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to delete message');
    }
    
    return response;
  }

  // Reply to message
  async replyToMessage(messageId: string, data: ReplyToMessageRequest): Promise<ApiResponse<{ id: string }>> {
    const response = await apiClient.post(`/messages/${messageId}/reply`, data);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to create reply');
    }
    
    return response;
  }

  // Report message
  async reportMessage(messageId: string, data: ReportMessageRequest): Promise<ApiResponse> {
    const response = await apiClient.post(`/messages/${messageId}/report`, data);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to report message');
    }
    
    return response;
  }
}

export const messagesApi = new MessagesApiService();