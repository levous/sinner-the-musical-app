export interface AppError {
  message: string;
  code?: string;
  originalError?: Error;
  timestamp: Date;
}

export class AppErrorHandler {
  static handleError(error: any, context?: string): AppError {
    const timestamp = new Date();
    
    let message = 'An unexpected error occurred';
    let code: string | undefined;
    let originalError: Error | undefined;

    if (error instanceof Error) {
      message = error.message;
      originalError = error;
    } else if (typeof error === 'string') {
      message = error;
    } else if (error?.message) {
      message = error.message;
      code = error.code;
    }

    const appError: AppError = {
      message,
      code,
      originalError,
      timestamp,
    };

    // Log error with context
    console.error(`Error${context ? ` in ${context}` : ''}:`, {
      message,
      code,
      timestamp,
      originalError,
    });

    // TODO: Send to crash reporting service
    // crashReporting.recordError(appError);

    return appError;
  }

  static getFirebaseErrorMessage(error: any): string {
    const errorCode = error?.code;
    
    switch (errorCode) {
      case 'auth/user-not-found':
        return 'No account found with this email address';
      case 'auth/wrong-password':
        return 'Incorrect password';
      case 'auth/email-already-in-use':
        return 'An account with this email already exists';
      case 'auth/weak-password':
        return 'Password should be at least 6 characters';
      case 'auth/invalid-email':
        return 'Please enter a valid email address';
      case 'auth/too-many-requests':
        return 'Too many failed attempts. Please try again later';
      case 'auth/network-request-failed':
        return 'Network error. Please check your connection';
      case 'permission-denied':
        return 'You do not have permission to perform this action';
      case 'not-found':
        return 'The requested resource was not found';
      case 'already-exists':
        return 'This resource already exists';
      case 'failed-precondition':
        return 'Operation failed due to invalid conditions';
      case 'out-of-range':
        return 'The provided value is out of valid range';
      case 'unimplemented':
        return 'This feature is not yet available';
      case 'internal':
        return 'Internal server error. Please try again later';
      case 'unavailable':
        return 'Service temporarily unavailable. Please try again later';
      case 'deadline-exceeded':
        return 'Request timed out. Please try again';
      default:
        return error?.message || 'An unexpected error occurred';
    }
  }

  static isNetworkError(error: any): boolean {
    return (
      error?.code === 'network-request-failed' ||
      error?.code === 'unavailable' ||
      error?.message?.includes('network') ||
      error?.message?.includes('connection')
    );
  }

  static isRetryableError(error: any): boolean {
    const retryableCodes = [
      'unavailable',
      'deadline-exceeded',
      'internal',
      'network-request-failed'
    ];
    
    return retryableCodes.includes(error?.code);
  }
}

export const withErrorHandling = <T extends (...args: any[]) => Promise<any>>(
  fn: T,
  context?: string
): T => {
  return (async (...args: any[]) => {
    try {
      return await fn(...args);
    } catch (error) {
      throw AppErrorHandler.handleError(error, context);
    }
  }) as T;
};