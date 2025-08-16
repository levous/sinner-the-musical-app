import { Request, Response, NextFunction } from 'express';

export const handleAsync = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };
};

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
  const status = err.status || 500;
  const message = err.message || 'Something went wrong';
  res.status(status).json({ error: message });
};

export const notFoundHandler = (req: Request, res: Response, next: NextFunction) => {
  res.status(404).json({ error: 'Not Found', path: req.originalUrl });
};
