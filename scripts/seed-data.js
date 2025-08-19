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

// Generate 200 diverse forum messages for Sinner The Musical community
const messageTopics = [
  // Performance & Rehearsal
  'Just finished an amazing rehearsal session!',
  'The chemistry between the cast is incredible tonight',
  'Anyone else getting nervous about opening night?',
  'Break a leg everyone! Tonight\'s the night! 🎭',
  'The costume fittings were absolutely stunning',
  'Tech rehearsal went so smoothly today',
  'The orchestra sounds phenomenal during run-through',
  'Stage makeup tips for dramatic scenes?',
  'Quick costume change practice paying off!',
  'The lighting design creates such an atmosphere',
  
  // Character Discussion
  'I love how complex the character development is',
  'The moral dilemmas in this show are so thought-provoking',
  'Each character\'s redemption arc hits differently',
  'The villain songs are absolutely fire 🔥',
  'Character motivations are so well written',
  'Love the character interactions in Act 2',
  'The ensemble work brings everything together',
  'Character costumes perfectly match their personalities',
  'The transformation scenes are powerful',
  'Backstory depth makes each role meaningful',
  
  // Music & Songs
  'That final song always gives me chills',
  'The harmonies in the opening number are gorgeous',
  'Orchestra pit sounds incredible from backstage',
  'Anyone else obsessed with the duet in Act 1?',
  'The music direction this season is outstanding',
  'Vocal warm-ups before each show are essential',
  'The piano accompaniment is beautifully arranged',
  'Love how the music builds emotional tension',
  'The reprises hit so much harder in context',
  'Sheet music practice sessions anyone?',
  
  // Behind the Scenes
  'Set construction crew deserves major props!',
  'The sound tech team works absolute magic',
  'Props department outdid themselves this time',
  'Stage management keeps everything running perfectly',
  'Wardrobe team handles quick changes like pros',
  'Hair and makeup transformations are incredible',
  'Box office reports are looking fantastic!',
  'Marketing team\'s promotional work is paying off',
  'Volunteer ushers make the experience special',
  'Concession stand treats are perfect intermission fuel',
  
  // Audience & Community
  'Standing ovation three nights in a row!',
  'The audience connection tonight was electric',
  'Community support has been overwhelming',
  'Local news coverage was so positive',
  'Seeing familiar faces in the audience each night',
  'Post-show meet and greets are so heartwarming',
  'Season subscribers are the backbone of theater',
  'New audience members discovering live theater',
  'Social media buzz is building momentum',
  'Word of mouth recommendations spreading fast',
  
  // Personal Growth
  'This show has pushed me beyond my comfort zone',
  'Learning so much about myself through this role',
  'Theater family bonds that last a lifetime',
  'Confidence building with each performance',
  'Grateful for this artistic growth opportunity',
  'Finding new depths in my craft',
  'The discipline of daily practice pays off',
  'Collaboration skills improving with each rehearsal',
  'Stage presence developing naturally over time',
  'This experience is transforming my artistry',
  
  // Technical Appreciation
  'Sound design creates such immersive moments',
  'Lighting cues are perfectly timed tonight',
  'Set pieces move so smoothly during scene changes',
  'Costume durability through multiple shows impressive',
  'Microphone placement working flawlessly',
  'Special effects add such dramatic impact',
  'Video projections enhance the storytelling',
  'Fog machines create perfect atmospheric moments',
  'Follow spot operators are artists themselves',
  'Technical rehearsals teach patience and precision',
  
  // Show Business
  'Regional theater scene is so vibrant right now',
  'Professional guest artists bring new energy',
  'Audition process was incredibly thorough',
  'Director\'s vision coming together beautifully',
  'Choreography challenges us in the best ways',
  'Voice coaching sessions improving technique',
  'Acting workshops between shows are valuable',
  'Industry connections forming naturally',
  'Performance reviews highlighting our strengths',
  'Theater education programs inspiring next generation',
  
  // Emotional Impact
  'This story resonates deeply with current times',
  'Themes of redemption speak to everyone',
  'Powerful messages about human nature',
  'The emotional journey leaves audiences speechless',
  'Cathartic moments in every performance',
  'Hope and healing through musical theater',
  'Universal truths explored through song',
  'Life lessons embedded in beautiful melodies',
  'Transformation possible for every character',
  'Art reflecting real human struggles and triumphs'
];

const testMessages = [];

// Generate messages with nested replies (2 levels deep max)
let messageCounter = 1;

// First, create top-level messages (about 120-140 messages)
for (let i = 1; i <= 140; i++) {
  const randomUserId = userIds[Math.floor(Math.random() * userIds.length)];
  const randomTopic = messageTopics[Math.floor(Math.random() * messageTopics.length)];
  
  // Create realistic timestamps spread over 3 months
  const baseDate = new Date('2024-01-01');
  const randomDays = Math.floor(Math.random() * 90); // 3 months
  const randomHours = Math.floor(Math.random() * 24);
  const randomMinutes = Math.floor(Math.random() * 60);
  const messageDate = new Date(baseDate.getTime() + (randomDays * 24 * 60 * 60 * 1000) + (randomHours * 60 * 60 * 1000) + (randomMinutes * 60 * 1000));
  
  let content = randomTopic;
  
  // Add some variety with emojis and longer content for some messages
  if (Math.random() < 0.2) { // 20% chance of emoji
    const emojis = ['🎭', '🎪', '🌟', '✨', '🎵', '🎶', '👏', '🔥', '💯', '❤️'];
    content += ' ' + emojis[Math.floor(Math.random() * emojis.length)];
  }
  
  if (Math.random() < 0.15) { // 15% chance of longer content
    const extensions = [
      ' This show has really changed my perspective on theater.',
      ' The community here is absolutely amazing.',
      ' Can\'t wait to see what\'s next for this production.',
      ' Every night brings new discoveries in performance.',
      ' The artistic collaboration is inspiring.',
      ' These experiences will stay with me forever.',
      ' Theater truly brings people together.',
      ' The creative process never ceases to amaze me.',
      ' Live performance has such unique energy.',
      ' This cast and crew are like family.'
    ];
    content += extensions[Math.floor(Math.random() * extensions.length)];
  }
  
  testMessages.push({
    id: `message-${messageCounter}`,
    userId: randomUserId,
    userName: testUsers.find(u => u.uid === randomUserId)?.displayName || 'Unknown User',
    content: content,
    parentId: null,
    status: 'active',
    contentFlags: [],
    createdAt: admin.firestore.Timestamp.fromDate(messageDate),
    updatedAt: admin.firestore.Timestamp.fromDate(messageDate),
    replies: []
  });
  
  messageCounter++;
}

// Now add replies to existing messages to reach 200 total messages
while (messageCounter <= 200) {
  // Pick a random top-level message to reply to
  const parentMessage = testMessages[Math.floor(Math.random() * testMessages.length)];
  const randomUserId = userIds[Math.floor(Math.random() * userIds.length)];
  const randomTopic = messageTopics[Math.floor(Math.random() * messageTopics.length)];
  
  // Create timestamp after parent message
  const parentDate = parentMessage.createdAt.toDate();
  const replyDelay = Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000); // Up to 7 days later
  const replyDate = new Date(parentDate.getTime() + replyDelay);
  
  // Generate contextual reply content
  const replyTypes = [
    'Absolutely agree! ' + randomTopic.toLowerCase(),
    'That\'s so true! ' + randomTopic,
    'I feel the same way about this',
    'Thanks for sharing! ' + randomTopic.toLowerCase(),
    'Couldn\'t have said it better myself',
    'This resonates with me too',
    'Great point! ' + randomTopic.toLowerCase(),
    'I\'ve had similar experiences',
    'This is exactly what I needed to hear',
    'So well said! ' + randomTopic.toLowerCase(),
    'I\'ve been thinking about this too',
    'Perfectly captured my feelings',
    'This is why I love this community',
    'Exactly what I was going to say',
    'You articulated this beautifully'
  ];
  
  let replyContent = replyTypes[Math.floor(Math.random() * replyTypes.length)];
  
  // Add emojis to some replies
  if (Math.random() < 0.25) { // 25% chance of emoji in replies
    const emojis = ['🎭', '👏', '✨', '❤️', '🌟', '🎵', '💯'];
    replyContent += ' ' + emojis[Math.floor(Math.random() * emojis.length)];
  }
  
  // Create the reply object
  const reply = {
    id: `message-${messageCounter}`,
    userId: randomUserId,
    userName: testUsers.find(u => u.uid === randomUserId)?.displayName || 'Unknown User',
    content: replyContent,
    parentId: parentMessage.id,
    status: 'active',
    contentFlags: [],
    createdAt: admin.firestore.Timestamp.fromDate(replyDate),
    updatedAt: admin.firestore.Timestamp.fromDate(replyDate),
    replies: []
  };
  
  // Add the reply to the parent message's replies array
  parentMessage.replies.push(reply);
  
  messageCounter++;
}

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