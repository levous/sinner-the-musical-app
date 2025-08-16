/**
 * Integration Test Setup
 * This setup configures tests to run against Firebase emulators
 */

// Configure environment for emulator testing
process.env.USE_EMULATOR = 'true';
process.env.EMULATOR_HOST = '127.0.0.1';

// Import Firebase admin for test data management
const admin = require('firebase-admin');

// Configure Firebase emulator connections
process.env.FIRESTORE_EMULATOR_HOST = 'localhost:8080';
process.env.FIREBASE_AUTH_EMULATOR_HOST = 'localhost:9099';
process.env.FIREBASE_STORAGE_EMULATOR_HOST = 'localhost:9199';

// Initialize Firebase Admin SDK for testing
if (!admin.apps.length) {
  admin.initializeApp({
    projectId: 'sinner-the-musical',
    storageBucket: 'sinner-the-musical.appspot.com'
  });
}

// Global test utilities
global.testUtils = {
  // Clean up test data after each test
  async cleanupTestData() {
    const db = admin.firestore();
    const auth = admin.auth();
    
    try {
      // Delete test collections
      const collections = ['users', 'photos', 'userMessages', 'reports'];
      
      for (const collectionName of collections) {
        const snapshot = await db.collection(collectionName).get();
        const batch = db.batch();
        
        snapshot.docs.forEach(doc => {
          batch.delete(doc.ref);
        });
        
        if (snapshot.docs.length > 0) {
          await batch.commit();
        }
      }
      
      // Delete test users
      const listUsersResult = await auth.listUsers(1000);
      const userDeletePromises = listUsersResult.users.map(user => 
        auth.deleteUser(user.uid).catch(() => {}) // Ignore errors for missing users
      );
      
      await Promise.all(userDeletePromises);
    } catch (error) {
      console.warn('Cleanup error (this is normal if emulators are not running):', error.message);
    }
  },

  // Create test user for integration tests
  async createTestUser(userData = {}) {
    const defaultUser = {
      uid: 'test-user-' + Date.now(),
      email: 'test@example.com',
      password: 'password123',
      displayName: 'Test User',
      role: 'user'
    };
    
    const user = { ...defaultUser, ...userData };
    
    // Create user in Auth
    await admin.auth().createUser({
      uid: user.uid,
      email: user.email,
      password: user.password,
      displayName: user.displayName,
      emailVerified: true
    });
    
    // Create user profile in Firestore
    await admin.firestore().collection('users').doc(user.uid).set({
      displayName: user.displayName,
      email: user.email,
      role: user.role,
      status: 'active',
      isProfilePublic: true,
      allowPhotoDownload: true,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    
    return user;
  },

  // Get Firebase admin instances
  getAdminAuth: () => admin.auth(),
  getAdminFirestore: () => admin.firestore(),
  getAdminStorage: () => admin.storage(),
};

// Setup and teardown hooks
beforeEach(async () => {
  // Clean up before each test to ensure isolation
  await global.testUtils.cleanupTestData();
});

afterEach(async () => {
  // Clean up after each test
  await global.testUtils.cleanupTestData();
});

// Increase timeout for integration tests
jest.setTimeout(30000);