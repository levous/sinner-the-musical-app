# React Native Social Photo App Development Plan

## App Overview
A cross-platform social photo sharing app with Firebase backend, supporting iOS and Android deployment. Features user authentication, photo sharing, messaging forum with one-level threading, content moderation, and role-based admin controls.

## Architecture & Technology Stack

### Core Technologies
- **Frontend**: React Native CLI
- **Backend**: Firebase (Auth, Firestore, Storage, Cloud Functions)
- **State Management**: React Context
- **Navigation**: React Navigation v6
- **UI Framework**: React Native Elements or NativeBase
- **Image Handling**: react-native-image-picker, react-native-image-resizer
- **Push Notifications**: Firebase Cloud Messaging

### Platform Deployment
- **Mobile**: React Native CLI build process
- **iOS**: Xcode build and App Store submission
- **Android**: Android Studio/Gradle build and Google Play submission
- **Distribution**: App Store, Google Play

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
    imageURL: string
    thumbnailURL: string
    caption: string
    status: 'active' | 'deleted' | 'disabled'
    contentFlag: ContentReport[] (array of reports)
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
    content: string
    parentId: string | null (for one-level threading)
    status: 'active' | 'deleted' | 'disabled'
    contentFlag: ContentReport[] (array of reports)
    createdAt: timestamp
    updatedAt: timestamp
    replies: UserMessage[] (array of user messages)
```

#### UserMessage Type
```
UserMessage {
   messageId: string
   userId: string (author)
   content: string
   parentId: string | null
   status: 'active' | 'deleted' | 'disabled'
   contentFlag: ContentReport[]
   createdAt: timestamp
   updatedAt: timestamp
   replies: UserMessage[]
}
```

#### ContentReport Type
```
ContentReport {
   reportedDate: date
   reportedByUserId: string
   reportedByName: string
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

### Phase 2: Core User Features (Weeks 2-3)
1. **User Profile Management**
   - [ ] Profile setup/edit screen
   - [ ] Profile photo selection (camera/gallery)
   - [ ] Image compression and upload
   - [ ] Profile viewing

2. **Photo Wall Feature**
   - [ ] Photo upload with caption
   - [ ] User's personal photo wall
   - [ ] Photo grid display
   - [ ] Photo detail view with zoom
   - [ ] Delete own photos

3. **Navigation & State Management**
   - [ ] Tab navigation setup
   - [ ] React Context store configuration
   - [ ] Error handling middleware

### Phase 3: Social Features (Weeks 4-5)
1. **UserMessages Forum**
   - [ ] Create new message posts
   - [ ] Thread view with one-level replies only
   - [ ] Reply functionality (single level)
   - [ ] Message editing/deletion (own messages)
   - [ ] Real-time updates with Firebase listeners

2. **Social Discovery**
   - [ ] All users list with search
   - [ ] User profile viewing
   - [ ] Combined photo wall (all users)
   - [ ] Photo filtering and sorting

3. **Content Reporting**
   - [ ] Report photo functionality
   - [ ] Report userMessage functionality
   - [ ] Report submission form
   - [ ] User feedback after reporting

### Phase 4: Admin Features (Week 6)
1. **Admin Dashboard**
   - [ ] Admin role checking middleware
   - [ ] Reported content queue
   - [ ] Content review interface
   - [ ] Bulk actions for content management

2. **Moderation Tools**
   - [ ] Accept/reject reports
   - [ ] Remove content functionality
   - [ ] User content history view
   - [ ] Admin activity logging

### Phase 5: Advanced Features & Optimization (Weeks 7-8)
1. **Performance Optimization**
   - [ ] Image lazy loading
   - [ ] Pagination for large datasets

2. **Push Notifications**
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

### Firebase Security Rules
```javascript
// Firestore Security Rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only read/write their own profile
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      allow read: if request.auth != null; // Public profiles
    }
    
    // Photos are readable by all authenticated users (only active)
    match /photos/{photoId} {
      allow read: if request.auth != null && resource.data.status == 'active';
      allow create, update, delete: if request.auth != null && 
        request.auth.uid == resource.data.userId;
    }
    
    // UserMessages forum permissions (only active)
    match /userMessages/{messageId} {
      allow read: if request.auth != null && resource.data.status == 'active';
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && 
        request.auth.uid == resource.data.userId;
    }
    
    // Admin-only access to reports
    match /reports/{reportId} {
      allow read, write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
      allow create: if request.auth != null;
    }
  }
}
```

### Cloud Functions for Backend Logic
- Content moderation automation
- Image processing and thumbnail generation
- Push notification triggers
- Analytics and usage tracking
- Batch operations for admin actions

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
│   │   │   ├── firebase/
│   │   │   ├── api/
│   │   │   └── storage/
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
└── .firebaserc              # Firebase project aliases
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

## Estimated Timeline: 10 weeks
- **Weeks 1**: Setup & Authentication
- **Weeks 2-3**: Core Features
- **Weeks 4-5**: Social Features
- **Week 6**: Admin Features
- **Weeks 7-8**: Advanced Features
- **Weeks 9-10**: Testing & Deployment

## Budget Considerations
- Firebase pricing (Firestore, Storage, Functions)
- Platform-specific build tools (Xcode, Android Studio)
- App Store developer fees ($99/year iOS, $25 one-time Android)
- Third-party services (analytics, crash reporting)
- Testing device procurement

This plan provides a solid foundation for building a production-ready social photo sharing app with all requested features and proper security considerations.