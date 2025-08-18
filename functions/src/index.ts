import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { photosRouter } from './routes/photos';
import { usersRouter } from './routes/users';
import { testRouter } from './routes/test';
import messagesRouter from './routes/messages';
import { adminRouter } from './routes/admin';
import { errorHandler, notFoundHandler } from './utils/errorHandler';


admin.initializeApp();

// API Express App (routed to "/api")
const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://yourapp.com'] // Replace with your actual domain
    : true, // Allow all origins in development
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check endpoint
app.get('/health', (req: express.Request, res: express.Response) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// API Routes (route from base "/api")
app.use('/test', testRouter);
app.use('/photos', photosRouter);
app.use('/users', usersRouter);
app.use('/messages', messagesRouter);
app.use('/admin', adminRouter);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Export the API as a Cloud Function
export const api = functions.runWith({
  timeoutSeconds: 60,
  memory: '1GB'
}).https.onRequest(app);

// Keep existing Cloud Functions
const firestore = admin.firestore();

export const helloWorld = functions.https.onRequest((request, response) => {
  functions.logger.info('Hello logs!', { structuredData: true });
  response.send('Hello from Firebase!');
});

export const onUserCreate = functions.auth.user().onCreate(async (user) => {
  const userRef = firestore.collection('users').doc(user.uid);
  
  return userRef.set({
    uid: user.uid,
    displayName: user.displayName || user.email?.split('@')[0] || 'User',
    email: user.email,
    profilePhotoURL: user.photoURL || '',
    role: 'user',
    status: 'active',
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    isProfilePublic: true,
    allowPhotoDownload: true,
  });
});

export const onPhotoCreate = functions.firestore
  .document('photos/{photoId}')
  .onCreate(async (snap, context) => {
    const photoData = snap.data();
    
    functions.logger.info('New photo created', {
      photoId: context.params.photoId,
      userId: photoData.userId,
    });
    
    return null;
  });