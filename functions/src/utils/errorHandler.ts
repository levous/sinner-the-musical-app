import { Request, Response, NextFunction } from 'express';
import { 
  ServiceError, 
  ValidationError, 
  NotFoundError as ServiceNotFoundError, 
  AuthorizationError as ServiceAuthorizationError 
} from '../services/types';

export const handleAsync = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// Legacy error functions (deprecated - use service errors instead)
export const NotFoundError = (message: string) => {
  const error = new Error(message);
  (error as any).status = 404;
  return error;
};

export const AuthorizationError = (message: string) => {
  const error = new Error(message);
  (error as any).status = 403;
  return error;
};

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  // Handle service errors
  if (err instanceof ServiceError) {
    return res.status(err.statusCode).json({ 
      success: false,
      error: err.message 
    });
  }

  // Handle validation errors
  if (err instanceof ValidationError) {
    return res.status(400).json({ 
      success: false,
      error: err.message 
    });
  }

  // Handle not found errors
  if (err instanceof ServiceNotFoundError) {
    return res.status(404).json({ 
      success: false,
      error: err.message 
    });
  }

  // Handle authorization errors
  if (err instanceof ServiceAuthorizationError) {
    return res.status(403).json({ 
      success: false,
      error: err.message 
    });
  }

  // Handle legacy errors with status
  if (err.status) {
    return res.status(err.status).json({ 
      success: false,
      error: err.message || 'Something went wrong' 
    });
  }

  // Default error handling
  console.error('Unhandled error:', err);
  return res.status(500).json({ 
    success: false,
    error: 'Internal server error' 
  });
};

export const notFoundHandler = (req: Request, res: Response, next: NextFunction) => {
  res.status(404).json({ 
    success: false,
    error: 'Not Found', 
    path: req.originalUrl 
  });
};
