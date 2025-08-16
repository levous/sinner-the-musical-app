/**
 * Firebase Emulator Seed Data Script
 * This script populates the emulators with test data for development and testing
 */

const admin = require('firebase-admin');

// Configure emulator connection
process.env.FIRESTORE_EMULATOR_HOST = 'localhost:8080';
process.env.FIREBASE_AUTH_EMULATOR_HOST = 'localhost:9099';
process.env.FIREBASE_STORAGE_EMULATOR_HOST = 'localhost:9199';

// Initialize Firebase Admin with emulator settings
admin.initializeApp({
  projectId: 'sinnerthemusical',
  storageBucket: 'sinnerthemusical.appspot.com'
});

const db = admin.firestore();
const auth = admin.auth();

// Test data
const testUsers = [
  {
    uid: 'test-user-1',
    email: 'user1@test.com',
    password: 'password123',
    displayName: 'Test User One',
    role: 'user'
  },
  {
    uid: 'test-user-2', 
    email: 'user2@test.com',
    password: 'password123',
    displayName: 'Test User Twoey',
    role: 'user'
  },
  {
    uid: 'test-admin',
    email: 'admin@test.com',
    password: 'admin123',
    displayName: 'Test Admin',
    role: 'admin'
  }
];

const testPhotos = [
  {
    id: 'photo-1',
    userId: 'test-user-1',
    imageURL: 'https://picsum.photos/800/600?random=1',
    thumbnailURL: 'https://picsum.photos/300/200?random=1',
    caption: 'Beautiful sunset from the concert',
    status: 'active',
    width: 800,
    height: 600,
    fileSize: 245760,
    createdAt: new Date('2024-01-15T10:00:00Z'),
    updatedAt: new Date('2024-01-15T10:00:00Z')
  },
  {
    id: 'photo-2',
    userId: 'test-user-2',
    imageURL: 'https://picsum.photos/800/600?random=2',
    thumbnailURL: 'https://picsum.photos/300/200?random=2',
    caption: 'Behind the scenes rehearsal photo',
    status: 'active',
    width: 800,
    height: 600,
    fileSize: 198432,
    createdAt: new Date('2024-01-16T14:30:00Z'),
    updatedAt: new Date('2024-01-16T14:30:00Z')
  },
  {
    id: 'photo-3',
    userId: 'test-user-1',
    imageURL: 'https://picsum.photos/800/600?random=3',
    thumbnailURL: 'https://picsum.photos/300/200?random=3',
    caption: 'Cast and crew after opening night!',
    status: 'active',
    width: 800,
    height: 600,
    fileSize: 312567,
    createdAt: new Date('2024-01-17T20:15:00Z'),
    updatedAt: new Date('2024-01-17T20:15:00Z')
  }
];

const testMessages = [
  {
    id: 'message-1',
    userId: 'test-user-1',
    content: 'So excited for opening night! Break a leg everyone! 🎭',
    parentId: null,
    status: 'active',
    createdAt: new Date('2024-01-10T09:00:00Z'),
    updatedAt: new Date('2024-01-10T09:00:00Z'),
    replies: []
  },
  {
    id: 'message-2',
    userId: 'test-user-2',
    content: 'Thank you! The rehearsals have been amazing. Can\'t wait to perform!',
    parentId: 'message-1',
    status: 'active',
    createdAt: new Date('2024-01-10T09:15:00Z'),
    updatedAt: new Date('2024-01-10T09:15:00Z'),
    replies: []
  },
  {
    id: 'message-3',
    userId: 'test-admin',
    content: 'Welcome to the Sinner The Musical community forum! Please keep all discussions respectful and on-topic.',
    parentId: null,
    status: 'active',
    createdAt: new Date('2024-01-08T12:00:00Z'),
    updatedAt: new Date('2024-01-08T12:00:00Z'),
    replies: []
  },
  {
    id: 'message-4',
    userId: 'test-user-2',
    content: 'This show needs to go global.',
    parentId: null,
    status: 'active',
    createdAt: new Date('2024-01-08T12:00:00Z'),
    updatedAt: new Date('2024-01-08T12:00:00Z'),
    replies: []
  }
];

async function createTestUsers() {
  console.log('📝 Creating test users...');
  
  for (const userData of testUsers) {
    try {
      // Create user in Firebase Auth
      await auth.createUser({
        uid: userData.uid,
        email: userData.email,
        password: userData.password,
        displayName: userData.displayName,
        emailVerified: true
      });

      // Create user profile in Firestore
      await db.collection('users').doc(userData.uid).set({
        displayName: userData.displayName,
        email: userData.email,
        role: userData.role,
        status: 'active',
        isProfilePublic: true,
        allowPhotoDownload: true,
        createdAt: admin.firestore.Timestamp.now(),
        updatedAt: admin.firestore.Timestamp.now()
      });

      console.log(`✅ Created user: ${userData.displayName} (${userData.email})`);
    } catch (error) {
      console.log(`⚠️  User ${userData.email} may already exist, skipping...`);
    }
  }
}

async function createTestPhotos() {
  console.log('📸 Creating test photos...');
  
  for (const photo of testPhotos) {
    try {
      await db.collection('photos').doc(photo.id).set(photo);
      console.log(`✅ Created photo: ${photo.caption}`);
    } catch (error) {
      console.error(`❌ Error creating photo ${photo.id}:`, error);
    }
  }
}

async function createTestMessages() {
  console.log('💬 Creating test messages...');
  
  for (const message of testMessages) {
    try {
      await db.collection('userMessages').doc(message.id).set(message);
      console.log(`✅ Created message: ${message.content.substring(0, 50)}...`);
    } catch (error) {
      console.error(`❌ Error creating message ${message.id}:`, error);
    }
  }
}

async function seedAllData() {
  try {
    console.log('🌱 Starting data seeding...');
    console.log('');
    
    await createTestUsers();
    console.log('');
    
    await createTestPhotos();
    console.log('');
    
    await createTestMessages();
    console.log('');
    
    console.log('✅ Data seeding completed successfully!');
    console.log('');
    console.log('Test accounts created:');
    console.log('👤 user1@test.com / password123 (User)');
    console.log('👤 user2@test.com / password123 (User)');
    console.log('👑 admin@test.com / admin123 (Admin)');
    console.log('');
    console.log('You can now use these accounts to test the application.');
    
  } catch (error) {
    console.error('❌ Error during data seeding:', error);
    process.exit(1);
  }
}

// Check if script is run directly
if (require.main === module) {
  seedAllData()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error('❌ Seeding failed:', error);
      process.exit(1);
    });
}

module.exports = {
  seedAllData,
  createTestUsers,
  createTestPhotos,
  createTestMessages
};