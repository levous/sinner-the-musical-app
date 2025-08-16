/**
 * Authentication Integration Tests
 * Tests authentication flows against Firebase emulators
 */

describe('Authentication Integration', () => {
  const { createTestUser, getAdminAuth, getAdminFirestore } = global.testUtils;

  test('should create user with profile', async () => {
    // Create test user
    const userData = {
      email: 'integration-test@example.com',
      displayName: 'Integration Test User',
      role: 'user'
    };
    
    const user = await createTestUser(userData);
    
    // Verify user exists in Auth
    const authUser = await getAdminAuth().getUser(user.uid);
    expect(authUser.email).toBe(userData.email);
    expect(authUser.displayName).toBe(userData.displayName);
    
    // Verify user profile exists in Firestore
    const profileDoc = await getAdminFirestore()
      .collection('users')
      .doc(user.uid)
      .get();
    
    expect(profileDoc.exists).toBe(true);
    const profileData = profileDoc.data();
    expect(profileData.email).toBe(userData.email);
    expect(profileData.displayName).toBe(userData.displayName);
    expect(profileData.role).toBe(userData.role);
    expect(profileData.status).toBe('active');
  });

  test('should handle multiple users', async () => {
    // Create multiple test users
    const user1 = await createTestUser({
      email: 'user1@example.com',
      displayName: 'User One'
    });
    
    const user2 = await createTestUser({
      email: 'user2@example.com',
      displayName: 'User Two'
    });
    
    // Verify both users exist
    const [authUser1, authUser2] = await Promise.all([
      getAdminAuth().getUser(user1.uid),
      getAdminAuth().getUser(user2.uid)
    ]);
    
    expect(authUser1.email).toBe('user1@example.com');
    expect(authUser2.email).toBe('user2@example.com');
    
    // Verify profiles exist
    const [profile1, profile2] = await Promise.all([
      getAdminFirestore().collection('users').doc(user1.uid).get(),
      getAdminFirestore().collection('users').doc(user2.uid).get()
    ]);
    
    expect(profile1.exists).toBe(true);
    expect(profile2.exists).toBe(true);
  });

  test('should cleanup between tests', async () => {
    // This test verifies that the cleanup function works
    // By this point, all previous test data should be cleaned up
    
    const usersSnapshot = await getAdminFirestore()
      .collection('users')
      .get();
    
    expect(usersSnapshot.empty).toBe(true);
  });
});

describe('Firestore Integration', () => {
  const { createTestUser, getAdminFirestore } = global.testUtils;

  test('should create and read documents', async () => {
    const user = await createTestUser();
    const db = getAdminFirestore();
    
    // Create a test photo document
    const photoData = {
      userId: user.uid,
      caption: 'Test photo',
      imageURL: 'https://example.com/test.jpg',
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    const photoRef = await db.collection('photos').add(photoData);
    
    // Read the document back
    const photoDoc = await photoRef.get();
    expect(photoDoc.exists).toBe(true);
    
    const retrievedData = photoDoc.data();
    expect(retrievedData.userId).toBe(user.uid);
    expect(retrievedData.caption).toBe('Test photo');
    expect(retrievedData.status).toBe('active');
  });

  test('should handle queries', async () => {
    const user = await createTestUser();
    const db = getAdminFirestore();
    
    // Create multiple test documents
    const photos = [
      { userId: user.uid, caption: 'Photo 1', status: 'active' },
      { userId: user.uid, caption: 'Photo 2', status: 'active' },
      { userId: user.uid, caption: 'Photo 3', status: 'deleted' }
    ];
    
    // Add all photos
    await Promise.all(
      photos.map(photo => db.collection('photos').add(photo))
    );
    
    // Query for active photos
    const activePhotosSnapshot = await db
      .collection('photos')
      .where('userId', '==', user.uid)
      .where('status', '==', 'active')
      .get();
    
    expect(activePhotosSnapshot.size).toBe(2);
    
    // Query for all user photos
    const allPhotosSnapshot = await db
      .collection('photos')
      .where('userId', '==', user.uid)
      .get();
    
    expect(allPhotosSnapshot.size).toBe(3);
  });
});