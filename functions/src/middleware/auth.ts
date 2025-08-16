
import { Request, Response, NextFunction } from 'express';
import * as admin from 'firebase-admin';
import { UserRecord } from 'firebase-admin/auth';

export interface AuthenticatedRequest extends Request {
  user: UserRecord;
}

export const authenticateUser = async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).send('Unauthorized: Missing or invalid authorization header');
  }

  const idToken = authHeader.split('Bearer ')[1];
  try {
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    (req as AuthenticatedRequest).user = await admin.auth().getUser(decodedToken.uid);
    return next();
  } catch (error) {
    console.error('Error verifying auth token:', error);
    return res.status(401).send('Unauthorized: Invalid token');
  }
};
