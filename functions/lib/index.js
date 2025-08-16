"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.onPhotoCreate = exports.onUserCreate = exports.helloWorld = void 0;
const functions = require("firebase-functions");
const admin = require("firebase-admin");
const { Firestore } = require("firebase-admin/firestore");
admin.initializeApp();
const firestore = admin.firestore();
exports.helloWorld = functions.https.onRequest((request, response) => {
    functions.logger.info('Hello logs!', { structuredData: true });
    response.send('Hello from Firebase!');
});
exports.onUserCreate = functions.auth.user().onCreate(async (user) => {
    var _a;
    const userRef = firestore.collection('users').doc(user.uid);
    return userRef.set({
        displayName: user.displayName || ((_a = user.email) === null || _a === void 0 ? void 0 : _a.split('@')[0]) || 'User',
        email: user.email,
        profilePhotoURL: user.photoURL || '',
        role: 'user',
        status: 'active',
        createdAt: Firestore.FieldValue.serverTimestamp(),
        updatedAt: Firestore.FieldValue.serverTimestamp(),
        isProfilePublic: true,
        allowPhotoDownload: true,
    });
});
exports.onPhotoCreate = functions.firestore
    .document('photos/{photoId}')
    .onCreate(async (snap, context) => {
    const photoData = snap.data();
    functions.logger.info('New photo created', {
        photoId: context.params.photoId,
        userId: photoData.userId,
    });
    return null;
});
//# sourceMappingURL=index.js.map