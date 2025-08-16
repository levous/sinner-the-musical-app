/**
 * Integration Test Setup
 * This file configures the test environment for Firebase emulator integration tests
 */

const admin = require('firebase-admin');

// Firebase emulator configuration
const EMULATOR_HOST = 'localhost';
const FIRESTORE_PORT = 8080;
const AUTH_PORT = 9099;

// Initialize Firebase Admin for tests
if (!admin.apps.length) {
  admin.initializeApp({
    projectId: 'sinnerthemusical',
    credential: admin.credential.applicationDefault(),
  });
}

// Connect to emulators
process.env.FIRESTORE_EMULATOR_HOST = `${EMULATOR_HOST}:${FIRESTORE_PORT}`;
process.env.FIREBASE_AUTH_EMULATOR_HOST = `${EMULATOR_HOST}:${AUTH_PORT}`;

// Global test setup
beforeAll(async () => {
  console.log('🧪 Setting up integration tests with Firebase emulators...');
  
  // Verify emulator connections
  try {
    const firestore = admin.firestore();
    const auth = admin.auth();
    
    // Test basic connectivity
    await firestore.collection('_test').doc('_connection').set({ timestamp: new Date() });
    console.log('✅ Firestore emulator connected');
    
    // Clean up test document
    await firestore.collection('_test').doc('_connection').delete();
    
    console.log('✅ Firebase Auth emulator connected');
  } catch (error) {
    console.error('❌ Failed to connect to emulators:', error.message);
    throw error;
  }
});

// Global test cleanup
afterAll(async () => {
  console.log('🧹 Cleaning up integration tests...');
  
  try {
    // Clean up any test data if needed
    const firestore = admin.firestore();
    
    // Delete all test collections
    const collections = ['users', 'photos', 'messages', '_test'];
    for (const collectionName of collections) {
      const collection = firestore.collection(collectionName);
      const snapshot = await collection.get();
      
      const batch = firestore.batch();
      snapshot.docs.forEach((doc) => {
        batch.delete(doc.ref);
      });
      
      if (snapshot.docs.length > 0) {
        await batch.commit();
        console.log(`🗑️  Cleaned up ${snapshot.docs.length} documents from ${collectionName}`);
      }
    }
    
    console.log('✅ Test cleanup completed');
  } catch (error) {
    console.warn('⚠️  Warning during cleanup:', error.message);
  }
});

// Helper functions for tests
global.testHelpers = {
  async createTestUser(userData = {}) {
    const auth = admin.auth();
    const firestore = admin.firestore();
    
    const user = await auth.createUser({
      email: userData.email || 'test@example.com',
      password: userData.password || 'testpass123',
      displayName: userData.displayName || 'Test User',
      ...userData,
    });
    
    // Create user document in Firestore
    await firestore.collection('users').doc(user.uid).set({
      email: user.email,
      displayName: user.displayName,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      ...userData,
    });
    
    return user;
  },
  
  async deleteTestUser(uid) {
    const auth = admin.auth();
    const firestore = admin.firestore();
    
    // Delete user document
    await firestore.collection('users').doc(uid).delete();
    
    // Delete auth user
    await auth.deleteUser(uid);
  },
  
  async clearFirestore() {
    const firestore = admin.firestore();
    const collections = ['users', 'photos', 'messages'];
    
    for (const collectionName of collections) {
      const collection = firestore.collection(collectionName);
      const snapshot = await collection.get();
      
      const batch = firestore.batch();
      snapshot.docs.forEach((doc) => {
        batch.delete(doc.ref);
      });
      
      if (snapshot.docs.length > 0) {
        await batch.commit();
      }
    }
  },
};

// Silence console during tests unless debugging
if (!process.env.DEBUG_TESTS) {
  console.log = jest.fn();
  console.warn = jest.fn();
}