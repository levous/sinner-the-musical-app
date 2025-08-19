import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import auth from '@react-native-firebase/auth';
import { Alert } from 'react-native';

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export class ApiClient {
  private client: AxiosInstance;
  private baseURL: string;
  private authFailureCallback?: () => void;

  constructor() {
    // Use emulator in development, production URL in production
    this.baseURL = __DEV__ 
      ? 'http://localhost:5001/sinnerthemusical/us-central1/api'
      : 'https://us-central1-sinnerthemusical.cloudfunctions.net/api';

    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  // Method to set auth failure callback
  setAuthFailureCallback(callback: () => void): void {
    this.authFailureCallback = callback;
  }

  private setupInterceptors(): void {
    // Request interceptor to add auth token
    this.client.interceptors.request.use(
      async (config: AxiosRequestConfig): Promise<AxiosRequestConfig> => {
        try {
          const user = auth().currentUser;
          if (user) {
            const token = await user.getIdToken();
            config.headers = {
              ...config.headers,
              Authorization: `Bearer ${token}`,
            };
          }
        } catch (error) {
          console.error('Error getting auth token:', error);
          // If we can't get a token, trigger auth failure callback
          if (this.authFailureCallback) {
            this.authFailureCallback();
          }
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response: AxiosResponse) => {
        return response;
      },
      async (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Token expired or invalid, try to refresh
          try {
            const user = auth().currentUser;
            if (user) {
              await user.getIdToken(true); // Force refresh
              // Retry the original request
              if (error.config) {
                const token = await user.getIdToken();
                error.config.headers = {
                  ...error.config.headers,
                  Authorization: `Bearer ${token}`,
                };
                return this.client.request(error.config);
              }
            }
          } catch (refreshError) {
            // If refresh fails, user needs to re-authenticate
            console.error('Token refresh failed:', refreshError);
            // Trigger auth failure callback to prompt login
            if (this.authFailureCallback) {
              this.authFailureCallback();
            }
          }
        }
        return Promise.reject(error);
      }
    );
  }

  // Generic request methods
  async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    try {
      console.log(url);
      const response = await this.client.get<ApiResponse<T>>(url, config);
      console.log(response);
      return response.data;
    } catch (error) {
      throw this.handleError(error as AxiosError);
    }
  }

  async post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.post<ApiResponse<T>>(url, data, config);
      return response.data;
    } catch (error) {
      console.log('API POST error:', error);
      throw this.handleError(error as AxiosError);
    }
  }

  async put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.put<ApiResponse<T>>(url, data, config);
      return response.data;
    } catch (error) {
      throw this.handleError(error as AxiosError);
    }
  }

  async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.delete<ApiResponse<T>>(url, config);
      return response.data;
    } catch (error) {
      throw this.handleError(error as AxiosError);
    }
  }

  private handleError(error: AxiosError): Error {
    if (error.response) {
      // Server responded with error status
      const data = error.response.data as any;
      const message = data?.message || `HTTP ${error.response.status}: ${error.response.statusText}`;
      const apiError = new Error(message);
      (apiError as any).statusCode = error.response.status;
      (apiError as any).code = data?.error;
      return apiError;
    } else if (error.request) {
      // Network error
      return new Error('Network error: Please check your internet connection');
    } else {
      // Other error
      return new Error(error.message || 'An unexpected error occurred');
    }
  }

  // Utility method to check if running in emulator
  isEmulator(): boolean {
    return __DEV__;
  }

  // Get base URL for debugging
  getBaseURL(): string {
    return this.baseURL;
  }
}

// Export singleton instance
export const apiClient = new ApiClient();