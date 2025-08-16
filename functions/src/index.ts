import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

admin.initializeApp();

const firestore = admin.firestore();

export const helloWorld = functions.https.onRequest((request, response) => {
  functions.logger.info('Hello logs!', { structuredData: true });
  response.send('Hello from Firebase!');
});

export const onUserCreate = functions.auth.user().onCreate(async (user) => {
  const userRef = firestore.collection('users').doc(user.uid);
  
  return userRef.set({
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