/**
 * Firebase Integration Tests
 * Tests Firebase emulator connectivity and basic operations
 */

const admin = require('firebase-admin');

describe('Firebase Integration', () => {
  let firestore;
  let auth;

  beforeAll(() => {
    firestore = admin.firestore();
    auth = admin.auth();
  });

  describe('Firestore Operations', () => {
    it('should connect to Firestore emulator', async () => {
      const testDoc = firestore.collection('_test').doc('connection-test');
      
      await testDoc.set({
        message: 'Hello from integration test',
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
      });

      const snapshot = await testDoc.get();
      expect(snapshot.exists).toBe(true);
      expect(snapshot.data().message).toBe('Hello from integration test');

      // Clean up
      await testDoc.delete();
    });

    it('should perform CRUD operations on user documents', async () => {
      const userId = 'test-user-' + Date.now();
      const userRef = firestore.collection('users').doc(userId);

      // Create
      await userRef.set({
        email: 'test@example.com',
        displayName: 'Test User',
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      // Read
      let snapshot = await userRef.get();
      expect(snapshot.exists).toBe(true);
      expect(snapshot.data().email).toBe('test@example.com');

      // Update
      await userRef.update({
        displayName: 'Updated Test User',
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      snapshot = await userRef.get();
      expect(snapshot.data().displayName).toBe('Updated Test User');

      // Delete
      await userRef.delete();
      snapshot = await userRef.get();
      expect(snapshot.exists).toBe(false);
    });
  });

  describe('Authentication Operations', () => {
    let testUser;

    afterEach(async () => {
      if (testUser) {
        try {
          await auth.deleteUser(testUser.uid);
          testUser = null;
        } catch (error) {
          // User might already be deleted
        }
      }
    });

    it('should create and delete users', async () => {
      testUser = await auth.createUser({
        email: 'integration-test@example.com',
        password: 'testpassword123',
        displayName: 'Integration Test User',
      });

      expect(testUser.uid).toBeDefined();
      expect(testUser.email).toBe('integration-test@example.com');

      // Verify user exists
      const userRecord = await auth.getUser(testUser.uid);
      expect(userRecord.email).toBe('integration-test@example.com');
    });

    it('should handle user authentication flow', async () => {
      testUser = await auth.createUser({
        email: 'auth-flow-test@example.com',
        password: 'testpassword123',
      });

      // Create custom token for testing
      const customToken = await auth.createCustomToken(testUser.uid);
      expect(customToken).toBeDefined();
      expect(typeof customToken).toBe('string');
    });
  });

  describe('Test Helpers', () => {
    it('should provide createTestUser helper', async () => {
      const user = await global.testHelpers.createTestUser({
        email: 'helper-test@example.com',
        displayName: 'Helper Test User',
      });

      expect(user.uid).toBeDefined();
      expect(user.email).toBe('helper-test@example.com');

      // Verify user document was created
      const userDoc = await firestore.collection('users').doc(user.uid).get();
      expect(userDoc.exists).toBe(true);
      expect(userDoc.data().email).toBe('helper-test@example.com');

      // Clean up
      await global.testHelpers.deleteTestUser(user.uid);
    });

    it('should provide clearFirestore helper', async () => {
      // Create some test data
      await firestore.collection('users').doc('test1').set({ name: 'User 1' });
      await firestore.collection('photos').doc('test1').set({ url: 'photo1.jpg' });

      // Clear all data
      await global.testHelpers.clearFirestore();

      // Verify data is cleared
      const usersSnapshot = await firestore.collection('users').get();
      const photosSnapshot = await firestore.collection('photos').get();

      expect(usersSnapshot.empty).toBe(true);
      expect(photosSnapshot.empty).toBe(true);
    });
  });
});