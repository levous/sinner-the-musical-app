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
  },
  {
    uid: 'test-user-3',
    email: 'user3@test.com',
    password: 'password123',
    displayName: 'Emma Rodriguez',
    role: 'user'
  },
  {
    uid: 'test-user-4',
    email: 'user4@test.com',
    password: 'password123',
    displayName: 'Marcus Thompson',
    role: 'user'
  },
  {
    uid: 'test-user-5',
    email: 'user5@test.com',
    password: 'password123',
    displayName: 'Sofia Chen',
    role: 'user'
  },
  {
    uid: 'test-user-6',
    email: 'user6@test.com',
    password: 'password123',
    displayName: 'David Johnson',
    role: 'user'
  },
  {
    uid: 'test-user-7',
    email: 'user7@test.com',
    password: 'password123',
    displayName: 'Aria Williams',
    role: 'user'
  },
  {
    uid: 'test-user-8',
    email: 'user8@test.com',
    password: 'password123',
    displayName: 'Jake Martinez',
    role: 'user'
  },
  {
    uid: 'test-user-9',
    email: 'user9@test.com',
    password: 'password123',
    displayName: 'Luna Park',
    role: 'user'
  }
];

const testPhotos = [];

// Generate photos for existing users
const userIds = ['test-user-1', 'test-user-2', 'test-admin', 'test-user-3', 'test-user-4', 'test-user-5', 'test-user-6', 'test-user-7', 'test-user-8', 'test-user-9'];
const captions = [
  'Beautiful sunset from the concert',
  'Behind the scenes rehearsal photo',
  'Cast and crew after opening night!',
  'Backstage moments before the show',
  'Amazing performance tonight',
  'Rehearsal in progress',
  'Getting ready for the big night',
  'Costume fitting session',
  'Final dress rehearsal',
  'Opening night celebration',
  'Post-show gathering',
  'Sound check in progress',
  'Lighting test for the show',
  'Cast bonding time',
  'Director giving notes',
  'Makeup artist at work',
  'Set construction progress',
  'Orchestra pit setup',
  'Audience filling in',
  'Curtain call moment',
  'Props being prepared',
  'Dance rehearsal session',
  'Vocal warm-ups',
  'Stage manager coordinating',
  'Box office busy night',
  'Program signing session',
  'Meet and greet with fans',
  'Theatre lobby before show',
  'Dressing room preparations',
  'Technical rehearsal',
  'Creative team meeting',
  'Choreography practice',
  'Music director at piano',
  'Costume department working',
  'Set painting in progress',
  'Cast reading through script',
  'Blocking rehearsal',
  'Photo call session',
  'Media interviews',
  'VIP reception',
  'Student matinee performance',
  'Workshop with young actors',
  'Community outreach event',
  'Fundraising gala',
  'Awards ceremony',
  'Cast recording session',
  'Documentary filming',
  'Behind the scenes tour',
  'Late night rehearsal',
  'Early morning call time'
];

for (let i = 1; i <= 103; i++) {
  const randomUserId = userIds[Math.floor(Math.random() * userIds.length)];
  const randomCaption = captions[Math.floor(Math.random() * captions.length)];
  const randomDate = new Date(2024, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1, Math.floor(Math.random() * 24), Math.floor(Math.random() * 60));
  const randomFileSize = Math.floor(Math.random() * 500000) + 100000;
  const userName = testUsers.find(user => user.uid === randomUserId)?.displayName || 'Unknown User';

  testPhotos.push({
    id: `photo-${i}`,
    userId: randomUserId,
    userName: userName,
    imageURL: `https://picsum.photos/id/${i}/800/600`,
    thumbnailURL: `https://picsum.photos/id/${i}/300/200`,
    caption: randomCaption,
    status: 'active',
    width: 800,
    height: 600,
    fileSize: randomFileSize,
    createdAt: randomDate,
    updatedAt: randomDate
  });
}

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