
import { Request, Response, NextFunction } from 'express';
import * as admin from 'firebase-admin';
import { UserRecord } from 'firebase-admin/auth';

export interface AuthenticatedRequest extends Request {
  user: UserRecord;
}

export const authenticateUser = async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  console.log('Authenticating request, Authorization header:', authHeader);
  if (!authHeader?.startsWith('Bearer ')) {
    console.error('Missing or invalid authorization header');
    return res.status(401).send('Unauthorized: Missing or invalid authorization header');
  }

  const idToken = authHeader.split('Bearer ')[1];
  console.log('Extracted ID token:', idToken);
  try {
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    console.log('Decoded token:', decodedToken);
    (req as AuthenticatedRequest).user = await admin.auth().getUser(decodedToken.uid);
    console.log('Authenticated user:', (req as AuthenticatedRequest).user);
    return next();
  } catch (error) {
    console.error('Error verifying auth token:', error);
    return res.status(401).send('Unauthorized: Invalid token');
  }
};

export const requireAdmin = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // First ensure user is authenticated
    const authReq = req as AuthenticatedRequest;
    if (!authReq.user) {
      return res.status(401).send('Unauthorized: User not authenticated');
    }

    // Get user document from Firestore to check role
    const userDoc = await admin.firestore()
      .collection('users')
      .doc(authReq.user.uid)
      .get();

    if (!userDoc.exists) {
      return res.status(404).send('User not found');
    }

    const userData = userDoc.data();
    if (userData?.role !== 'admin') {
      return res.status(403).send('Forbidden: Admin access required');
    }

    return next();
  } catch (error) {
    console.error('Error checking admin role:', error);
    return res.status(500).send('Internal server error');
  }
};
