# React Native Social Photo App Development Plan

## App Overview
A cross-platform social photo sharing app with Firebase backend, supporting iOS and Android deployment. Features user authentication, photo sharing, messaging forum with one-level threading, content moderation, and role-based admin controls.

**Architecture**: Client-side authentication with server-side API for all feature behavior.
- **Authentication**: Client-side Firebase Auth (email/password, social login)
- **API Backend**: Firebase Functions providing JSON REST API endpoints
- **Data Flow**: Clients authenticate with Firebase, then pass OAuth tokens to API for all operations
- **Feature Management**: All photo and message operations handled through API endpoints

## Architecture & Technology Stack

### Core Technologies
- **Frontend**: React Native CLI
- **Authentication**: Firebase Auth (client-side only)
- **API Backend**: Firebase Cloud Functions (JSON REST API)
- **Database**: Firestore (accessed via API only)
- **Storage**: Firebase Storage (accessed via API only)
- **State Management**: React Context
- **Navigation**: React Navigation v6
- **HTTP Client**: Axios or Fetch for API communication
- **Image Handling**: react-native-image-picker, react-native-image-resizer
- **Push Notifications**: Firebase Cloud Messaging

### Platform Deployment
- **Mobile**: React Native CLI build process
- **iOS**: Xcode build and App Store submission
- **Android**: Android Studio/Gradle build and Google Play submission
- **Distribution**: App Store, Google Play

## API Architecture Design

### Authentication Flow
1. **Client-side Authentication**: Users authenticate with Firebase Auth
2. **Token Management**: Client obtains Firebase ID token
3. **API Authorization**: All API requests include Firebase ID token in Authorization header
4. **Server-side Verification**: Cloud Functions verify token and extract user information

### API Endpoints Structure

#### Photo Management API
```
POST   /api/photos              - Upload new photo with caption
GET    /api/photos              - Get user's photos (paginated)
GET    /api/photos/all          - Get all public photos (paginated, sorted by date descending)
GET    /api/photos/{photoId}    - Get specific photo details
PUT    /api/photos/{photoId}    - Update photo caption
DELETE /api/photos/{photoId}    - Delete user's photo
POST   /api/photos/{photoId}/report - Report inappropriate photo
```

#### Message Forum API
```
POST   /api/messages            - Create new message
GET    /api/messages            - Get all messages (paginated, threaded, sorted by date descending)
GET    /api/messages/{messageId} - Get specific message with replies
PUT    /api/messages/{messageId} - Update own message
DELETE /api/messages/{messageId} - Delete own message
POST   /api/messages/{messageId}/reply - Reply to message (one level only)
POST   /api/messages/{messageId}/report - Report inappropriate message
```

#### User Profile API
```
GET    /api/users/profile       - Get own profile
PUT    /api/users/profile       - Update own profile
POST   /api/users/profile/photo - Upload profile photo
GET    /api/users/{userId}      - Get public user profile
GET    /api/users               - Get all users (search/filter)
```

#### Admin API (Admin role required)
```
GET    /api/admin/reports       - Get pending content reports
POST   /api/admin/reports/{reportId}/review - Review content report
GET    /api/admin/users         - Admin user management
PUT    /api/admin/users/{userId}/status - Enable/disable user
DELETE /api/admin/content/{contentId} - Remove content
```

### Request/Response Format
- **Authentication**: Bearer token in Authorization header
- **Content-Type**: application/json for all requests
- **Error Handling**: Consistent error response format with status codes
- **Data Validation**: Server-side validation for all inputs

### Security Implementation
- Firebase Admin SDK for token verification
- Role-based access control (RBAC)
- Input validation and sanitization
- Rate limiting per user/IP
- Content filtering and moderation

## Database Schema Design

### Collections Structure

#### Users Collection
```
users/{userId}
   displayName: string
   email: string
   profilePhotoURL: string
   role: 'user' | 'admin'
   status: 'active' | 'deleted' | 'disabled'
   createdAt: timestamp
   updatedAt: timestamp
   isProfilePublic: boolean
   allowPhotoDownload: boolean
```

#### Photos Collection
```
photos/{photoId}
    userId: string (owner)
    userName: string
    imageURL: string
    thumbnailURL: string
    caption: string
    status: 'active' | 'deleted' | 'disabled'
    contentFlags: ContentReport[] (array of reports)
    createdAt: timestamp
    updatedAt: timestamp
    width: number
    height: number
    fileSize: number
```

#### UserMessages Collection
```
userMessages/{messageId}
    userId: string (author)
    userName: string
    content: string
    parentId: string | null (for one-level threading)
    status: 'active' | 'deleted' | 'disabled'
    contentFlags: ContentReport[] (array of reports)
    createdAt: timestamp
    updatedAt: timestamp
    replies: UserMessage[] (array of user messages)
```

#### UserMessage Type
```
UserMessage {
   messageId: string
   userId: string (author)
   userName: string
   content: string
   parentId: string | null
   status: 'active' | 'deleted' | 'disabled'
   contentFlags: ContentReport[]
   createdAt: timestamp
   updatedAt: timestamp
   replies: UserMessage[]
}
```

#### ContentReport Type
```
ContentReport {
   reportedDate: date
   reporterUserId: string
   reporterUserName: string
   reviewStatus: 'pending' | 'accepted' | 'rejected'
   reviewedAt: timestamp | null
   reviewedByUserId: string | null
   reason: string
   notes: string
}
```

#### Reports Collection (Admin Dashboard Queries)
```
reports/{reportId}
   reportedContentId: string
   contentType: 'photo' | 'userMessage'
   reporterUserId: string
   reporterUserName: string
   reason: string
   status: 'pending' | 'accepted' | 'rejected'
   reviewedByUSerId: string | null
   reviewedAt: timestamp | null
   reportedAt: timestamp
   notes: string
```

## Development Phases

### Phase 1: Project Setup & Authentication (Week 1)
1. **Initialize Project**
   - [x] Create `./react-ui/` directory for React Native app
   - [x] Initialize React Native app project in `./react-ui/`
   - [x] Configure TypeScript in `./react-ui/`
   - [x] Set up ESLint, Prettier in React Native app
   - [x] Configure VS Code workspace

2. **Firebase Setup**
   - [x] Configure for Firebase project "SinnerTheMusical"
   - [x] Configure Authentication (Email/Password, Google, Apple)
   - [x] Set up Firestore security rules
   - [x] Configure Firebase Storage
   - [x] Initialize Cloud Functions project

3. **Basic Authentication Flow**
   - [x] Login/Register screens
   - [x] Email verification
   - [x] Password reset functionality
   - [x] Protected route navigation
   - [x] User profile creation

4. **Firebase Simulator Support**
   - [x] Configure Firebase emulator suite for local development
   - [x] Set up Firestore emulator for database operations
   - [x] Configure Authentication emulator for auth testing
   - [x] Set up Cloud Functions emulator for API development
   - [x] Configure Storage emulator for file upload testing
   - [x] Create emulator startup scripts and configuration
   - [x] Set up different environments (development/production)
   - [x] Integration testing with emulated services
   - [x] Seed data scripts for consistent testing

### Phase 2: API Backend & Core Features (Weeks 2-3)
1. **API Backend Development**
   - [x] Cloud Functions project setup
   - [x] Authentication middleware implementation
   - [x] User profile API endpoints
   - [x] Photo management API endpoints
   - [x] Error handling and validation
   - [x] Rate limiting implementation

2. **Client-side API Integration**
   - [x] HTTP client service setup (Axios/Fetch)
   - [x] Firebase Auth token management
   - [x] API service layer for all endpoints
   - [x] Error handling for network requests

3. **User Profile Management (API-driven)**
   - [x] Profile setup/edit screen
   - [x] Profile photo selection (camera/gallery)
   - [x] Image compression and upload
   - [x] Profile viewing
   - [x] Integration with profile API endpoints

4. **Photo Wall Feature (API-driven)**
   - [x] Photo upload with caption UI
   - [x] User's personal photo wall UI
   - [x] Photo grid display
   - [x] Photo detail view with zoom
   - [x] Delete own photos UI
   - [x] Integration with photo API endpoints
   - [x] API photo upload endpoint 
     - [x] receives photo image data
     - [x] creates thumbnail
     - [x] stores photo and thumbnail urls and text data
   - [x] Integration with react native UI

5. **Navigation & State Management**
   - [x] Tab navigation setup
   - [x] React Context store configuration
   - [x] Error handling middleware
   - [x] Navigation implementation

6. **Content Reporting**
   - [x] Photo Report API
   - [x] Remove photo from photo wall results when it contains a contentFlag from the current user

### Phase 3: Social Features (API-driven) (Weeks 4-5)
1. **Message Forum API Development**
   - [x] Create MessageService business logic layer
     - [x] Message CRUD operations
     - [x] One-level reply threading system
     - [x] Message validation and sanitization
     - [x] Message reporting functionality
   - [x] Create message types and interfaces
     - [x] UserMessage interface with reply support
     - [x] Message input/output DTOs
     - [x] Pagination interfaces for messages
   - [x] Implement message API routes
     - [x] POST /messages - Create new message
     - [x] GET /messages - Get all messages with pagination
     - [x] GET /messages/:messageId - Get specific message with replies
     - [x] PUT /messages/:messageId - Update message (author only)
     - [x] DELETE /messages/:messageId - Delete message (author only)
     - [x] POST /messages/:messageId/reply - Reply to message
     - [x] POST /messages/:messageId/report - Report message
   - [x] Add message validation schemas
     - [x] Message creation validation
     - [x] Reply creation validation
     - [x] Message update validation
     - [x] Report validation for messages

2. **Message Forum Client Integration**
   - [x] Create message forum screen structure
     - [x] MessageForumScreen component
     - [x] MessageCard component for individual messages
     - [x] ReplyCard component for replies
     - [x] MessageComposer component for new messages
   - [x] Implement message API client
     - [x] Message CRUD API calls in services/api/messages.ts
     - [x] Error handling for message operations
     - [x] Optimistic updates for better UX
   - [x] Add message forum navigation
     - [x] Add Messages tab to bottom navigation
     - [x] Message detail screen for thread view
     - [x] Reply composition screen
   - [x] Implement message features
     - [x] Message creation with validation
     - [x] Reply functionality with thread view
     - [x] Message editing (author only)
     - [x] Message deletion with confirmation
     - [x] Message reporting functionality
     - [x] Pull-to-refresh for message list
     - [x] Infinite scroll for message pagination

3. **User Discovery API Development**
   - [x] Create UserDiscoveryService
     - [x] Get all users with search functionality
     - [x] User profile access control
     - [x] Privacy-aware user listing
   - [x] Implement user discovery routes
     - [x] GET /users - Get all users with search and pagination
     - [x] GET /users/search?q={query} - Search users by name/email
     - [x] GET /users/:userId/profile - Get public user profile
   - [ ] User discovery client integration
     - [ ] Create UserDiscoveryScreen
     - [ ] UserCard component for user list
     - [ ] User search functionality
     - [ ] Navigation to user profiles
     - [ ] Integration with existing ProfileScreen

4. **Enhanced Content Reporting**
   - [ ] Extend existing photo reporting
     - [ ] Add user feedback after reporting
     - [ ] Report status tracking
   - [x] Message reporting (handled in Message Forum API)
   - [ ] Report management for users
     - [ ] View own submitted reports
     - [ ] Report status updates

### Phase 4: Admin Features (API-driven) (Week 6)
1. **Admin API Development**
   - [x] Admin authentication middleware
   - [x] Content moderation API endpoints
   - [x] User management API endpoints
   - [x] Report review API endpoints
   - [x] Admin activity logging API

2. **Admin Dashboard (API-driven)**
   - [x] Admin role checking on client
   - [x] Reported content queue (API integration)
   - [x] Content review interface with API calls
   - [ ] Bulk actions for content management
   - [ ] User management interface

3. **Moderation Tools (API-driven)**
   - [x] Accept/reject reports via API
   - [x] Remove content functionality via API
   - [x] User content history view (API-driven)
   - [ ] ContentReport review UI
     - [ ] Tapping content report item shows ContentReportItemDetail: the reported content (Photo | UserMessage) with the ContentReport details
     - [ ] ContentReportItemDetail provides ability to update `ContentReport.reviewStatus`. 
           Update reviewStatus, reviewedByUserId and reviewedAt in contentReports collection record
           Update reviewStatus in target content item record (Photo | UserMessage). Note that a UserMessage with a parent Id must be updated as a child of its parent record.

### Phase 5: Advanced Features & Optimization (Weeks 7-8)
1. **Data Update sync**
   - [ ] API endpoint to retrieve recent updates `userMessagesSince(date: Date): UseMessage[]`
   - [ ] UI integration to query every 10 seconds for recent updates, 
         Store newest updateDate in memory from retrieved userMessages, use for next check
   - [ ] When records are returned, replace locally if id matches, append otherwise.

2. **Push Notifications**x
   - [ ] New userMessage notifications
   - [ ] Photo wall activity
   - [ ] Admin report notifications
   - [ ] User engagement notifications

3. **Security Enhancements**
   - [ ] Input validation and sanitization
   - [ ] Rate limiting via Cloud Functions
   - [ ] Content filtering
   - [ ] Suspicious activity detection

### Phase 6: Testing & Deployment (Weeks 9-10)
1. **Testing Strategy**
   - [ ] Unit tests for utilities and hooks
   - [ ] Integration tests for Firebase operations
   - [ ] E2E tests with Detox
   - [ ] Performance testing

2. **Platform Deployment**
   - [ ] iOS App Store submission (Xcode build process)
   - [ ] Google Play Store submission (Android Studio/Gradle)
   - [ ] CI/CD pipeline with GitHub Actions for automated builds

## Security & Privacy Considerations

### Firebase Security Rules (API-Only Access)
```javascript
// Firestore Security Rules - All access restricted to Cloud Functions only
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // All collections are only accessible via Cloud Functions
    // Clients must use API endpoints for all operations
    match /{document=**} {
      allow read, write: if false; // Deny all direct client access
    }
  }
}

// Firebase Storage Rules - API-only access
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read, write: if false; // Deny all direct client access
    }
  }
}
```

### Cloud Functions Security Implementation
```typescript
// Example middleware for token verification
async function authenticateUser(req: Request): Promise<UserRecord> {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    throw new Error('Unauthorized: Missing or invalid authorization header');
  }
  
  const idToken = authHeader.split('Bearer ')[1];
  const decodedToken = await admin.auth().verifyIdToken(idToken);
  const userRecord = await admin.auth().getUser(decodedToken.uid);
  
  return userRecord;
}

// Role-based access control
function requireAdmin(userRecord: UserRecord): void {
  // Check user role from Firestore user document
  if (userRecord.customClaims?.role !== 'admin') {
    throw new Error('Forbidden: Admin access required');
  }
}
```

### API Security Features
- **Authentication**: Firebase ID token verification for all endpoints
- **Authorization**: Role-based access control (user/admin)
- **Input Validation**: Server-side validation using Joi or similar
- **Rate Limiting**: Per-user and per-IP rate limiting
- **Content Filtering**: Automated content moderation
- **Error Handling**: Secure error responses (no data leakage)
- **Logging**: Comprehensive audit logging for all operations

## Project Structure

This structure organizes the React Native frontend into a dedicated `./react-ui/` subfolder, separating it from backend configuration and other project concerns.

### Benefits of Subfolder Organization:
- **Clear separation** between frontend and backend code
- **Easier deployment** - each part can have its own CI/CD pipeline  
- **Independent versioning** and dependency management
- **Team collaboration** - frontend and backend developers can work independently
- **Future extensibility** - easy to add additional apps (admin dashboard, etc.)

```
./
├── react-ui/                    # React Native app
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   ├── auth/
│   │   │   ├── photos/
│   │   │   ├── messages/
│   │   │   └── admin/
│   │   ├── screens/
│   │   │   ├── auth/
│   │   │   ├── profile/
│   │   │   ├── photos/
│   │   │   ├── messages/
│   │   │   └── admin/
│   │   ├── navigation/
│   │   ├── services/
│   │   │   ├── firebase/        # Auth only (no direct Firestore/Storage)
│   │   │   ├── api/            # HTTP client for all API calls
│   │   │   └── auth/           # Token management
│   │   ├── store/
│   │   │   ├── slices/
│   │   │   └── middleware/
│   │   ├── utils/
│   │   ├── hooks/
│   │   ├── constants/
│   │   └── types/
│   ├── package.json
│   ├── app.json
│   ├── tsconfig.json
│   ├── metro.config.js
│   ├── babel.config.js
│   ├── eas.json
│   ├── App.tsx
│   ├── index.js
│   ├── android/               # Android-specific files
│   ├── ios/                   # iOS-specific files
│   └── web/                   # Web-specific files
├── functions/                 # Firebase Cloud Functions
│   ├── src/
│   ├── package.json
│   └── tsconfig.json
├── firestore.rules           # Firestore security rules
├── storage.rules             # Firebase Storage rules
├── firebase.json             # Firebase project config
├── .firebaserc              # Firebase project aliases
├── firebase-emulator.json    # Emulator configuration
└── scripts/
    ├── start-emulators.sh   # Emulator startup script
    └── seed-data.js         # Test data seeding
```

## Firebase Emulator Configuration

### Emulator Suite Setup

The Firebase Emulator Suite provides local development environment for all Firebase services, enabling offline development and testing without affecting production data.

#### Firebase.json Configuration
```json
{
  "emulators": {
    "auth": {
      "port": 9099
    },
    "firestore": {
      "port": 8080
    },
    "storage": {
      "port": 9199
    },
    "functions": {
      "port": 5001
    },
    "ui": {
      "enabled": true,
      "port": 4000
    },
    "singleProjectMode": true
  },
  "functions": [
    {
      "source": "functions",
      "codebase": "default",
      "ignore": [
        "node_modules",
        ".git",
        "firebase-debug.log",
        "firebase-debug.*.log"
      ]
    }
  ],
  "firestore": {
    "rules": "firestore.rules",
    "indexes": "firestore.indexes.json"
  },
  "storage": {
    "rules": "storage.rules"
  }
}
```

#### Development Scripts
```bash
# scripts/start-emulators.sh
#!/bin/bash
echo "Starting Firebase Emulators..."
firebase emulators:start --import=./emulator-data --export-on-exit

# Alternative for CI/CD
firebase emulators:exec --import=./emulator-data "npm test"
```

#### Environment Configuration
```typescript
// src/services/firebase/config.ts
const isEmulator = __DEV__ && process.env.USE_EMULATOR === 'true';

if (isEmulator) {
  // Connect to emulators
  auth().useEmulator('http://localhost:9099');
  firestore().useEmulator('localhost', 8080);
  storage().useEmulator('localhost', 9199);
}
```

#### Seed Data Configuration
```javascript
// scripts/seed-data.js
const admin = require('firebase-admin');

// Initialize with emulator
process.env.FIRESTORE_EMULATOR_HOST = 'localhost:8080';
process.env.FIREBASE_AUTH_EMULATOR_HOST = 'localhost:9099';

admin.initializeApp({ projectId: 'demo-project' });

async function seedData() {
  // Create test users
  const testUsers = [
    { uid: 'test-user-1', email: 'user1@test.com', displayName: 'Test User 1' },
    { uid: 'test-admin', email: 'admin@test.com', displayName: 'Test Admin' }
  ];

  // Create test photos and messages
  // ... seed implementation
}
```

#### Client-side Emulator Connection
```typescript
// Development environment detection
const connectToEmulators = () => {
  if (__DEV__ && !auth().app.options.projectId?.startsWith('demo-')) {
    // Only connect to emulators in development
    auth().useEmulator('http://localhost:9099');
    firestore().useEmulator('localhost', 8080);
    storage().useEmulator('localhost', 9199);
  }
};
```

### Emulator Benefits

#### Development Advantages
- **Offline Development**: Work without internet connection
- **Fast Iteration**: No network latency for database operations
- **Cost-Free Testing**: No charges for emulator usage
- **Data Isolation**: Separate development data from production
- **Consistent State**: Reproducible test scenarios

#### Testing Benefits
- **Integration Testing**: Test full API flows locally
- **Security Rules Testing**: Validate Firestore rules without production impact
- **Performance Testing**: Measure function execution times
- **Error Scenario Testing**: Simulate network failures and edge cases

#### CI/CD Integration
```yaml
# .github/workflows/test.yml
- name: Start Firebase Emulators
  run: |
    npm install -g firebase-tools
    firebase emulators:exec --import=./test-data "npm run test:integration"
```

## Key Development Best Practices

### Code Quality
- TypeScript for type safety
- ESLint + Prettier for code formatting
- Husky for pre-commit hooks
- Absolute imports with path mapping

### Performance
- Image optimization and caching
- Lazy loading for large lists
- Memoization for expensive operations
- Efficient Firebase queries with proper indexing

### User Experience
- Loading states and skeleton screens
- Offline functionality
- Error boundaries and graceful error handling
- Accessibility compliance (WCAG guidelines)

### Testing Strategy
- Jest for unit testing
- React Native Testing Library
- Detox for E2E testing
- Firebase emulators for development testing

## Deployment Checklist

### Pre-deployment
- [ ] Security audit of Firebase rules
- [ ] Performance testing on low-end devices
- [ ] Accessibility testing
- [ ] App store compliance review
- [ ] Privacy policy and terms of service
- [ ] Analytics implementation

### App Store Requirements
- [ ] App icons for all sizes
- [ ] Screenshots for all device types
- [ ] App store descriptions
- [ ] Age rating classification
- [ ] Content policy compliance

## Current Implementation Status

### ✅ Completed (Phase 1-2 Frontend)
- **Authentication Flow**: Complete client-side Firebase Auth implementation
- **Navigation System**: Full navigation between all screens with TypeScript types
- **UI Components**: All screens implemented (Profile, Photo Wall, Photo Upload, Photo Detail, Messages, Admin)
- **State Management**: React Context setup for all features
- **Error Handling**: Comprehensive error boundaries and utilities
- **Image Processing**: Photo compression and upload utilities

### 🚧 Next Steps (API Backend Integration)
**Priority 1: Cloud Functions API Setup**
1. Initialize Firebase Cloud Functions project
2. Implement authentication middleware
3. Create photo management API endpoints
4. Create user profile API endpoints
5. Set up proper error handling and validation

**Priority 2: Client-side API Integration**
1. Replace current Context implementations with API calls
2. Implement HTTP client service layer
3. Add proper loading states and error handling
4. Test all user flows with real API backend

## Estimated Timeline: 10 weeks
- **Week 1**: ✅ Setup & Authentication (Complete)
- **Weeks 2-3**: ✅ Frontend UI + 🚧 API Backend Development
- **Weeks 4-5**: Social Features (API-driven)
- **Week 6**: Admin Features (API-driven)
- **Weeks 7-8**: Advanced Features & Optimization
- **Weeks 9-10**: Testing & Deployment

## Budget Considerations
- Firebase pricing (Firestore, Storage, Functions)
- Platform-specific build tools (Xcode, Android Studio)
- App Store developer fees ($99/year iOS, $25 one-time Android)
- Third-party services (analytics, crash reporting)
- Testing device procurement

This plan provides a solid foundation for building a production-ready social photo sharing app with all requested features and proper security considerations.