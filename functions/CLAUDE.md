# Firebase Functions Architecture - Sinner The Musical App

## Overview

This Firebase Functions implementation provides a REST API backend for a photo-sharing application built with Express.js and TypeScript. The architecture follows a modular design with clear separation of concerns across middleware, routes, services, utilities, and types.

## Project Structure

```
functions/
├── src/                    # TypeScript source code
│   ├── index.ts           # Main entry point and function exports
│   ├── middleware/        # Request processing middleware
│   │   ├── auth.ts        # Firebase Authentication middleware
│   │   ├── rateLimit.ts   # Rate limiting configurations
│   │   └── upload.ts      # File upload handling with Multer
│   ├── routes/            # API route handlers (thin HTTP layer)
│   │   ├── photos.ts      # Photo management endpoints
│   │   ├── users.ts       # User profile management
│   │   └── test.ts        # Health check and testing endpoints
│   ├── services/          # Business logic layer
│   │   ├── PhotoService.ts    # Photo business logic
│   │   ├── UserService.ts     # User profile business logic
│   │   ├── StorageService.ts  # File storage operations
│   │   ├── types.ts           # Service type definitions
│   │   └── index.ts           # Service exports
│   ├── utils/             # Utility functions
│   │   ├── errorHandler.ts    # Error handling utilities
│   │   ├── validation.ts      # Joi validation schemas
│   │   ├── firebaseUtils.ts   # Firebase helper functions
│   │   └── storageUtils.ts    # Legacy storage operations (deprecated)
│   └── types/             # TypeScript type definitions
│       └── index.ts       # Shared interfaces and types
├── lib/                   # Compiled JavaScript output
├── package.json          # Dependencies and scripts
└── tsconfig.json         # TypeScript configuration
```

## Core Architecture

### Main Application (`src/index.ts`)

The application is structured as an Express.js app exported as a Firebase Cloud Function:

- **Security Middleware**: Helmet for security headers, CORS configuration
- **Request Processing**: JSON/URL-encoded body parsing with 10MB limits
- **Health Check**: `/health` endpoint for monitoring
- **Route Organization**: Modular routing with `/test`, `/photos`, `/users` endpoints
- **Error Handling**: Centralized error handling and 404 responses
- **Cloud Function Export**: Configured with 60-second timeout and 1GB memory

### Additional Cloud Functions

- **`helloWorld`**: Simple HTTP function for testing
- **`onUserCreate`**: Auth trigger that creates user profiles in Firestore
- **`onPhotoCreate`**: Firestore trigger for photo creation events

## Service Layer Architecture

The application implements a clean service layer pattern that separates business logic from HTTP handling:

### Service Design Principles

- **Separation of Concerns**: Routes handle HTTP requests/responses, services handle business logic
- **Single Responsibility**: Each service manages one domain area (photos, users, storage)
- **Dependency Injection**: Services compose other services as needed
- **Error Handling**: Services throw typed errors that routes convert to HTTP responses
- **Type Safety**: Full TypeScript coverage with interfaces and DTOs

### Core Services

#### PhotoService (`services/PhotoService.ts`)
- Photo upload processing (base64, multipart, legacy URLs)
- CRUD operations with authorization checks
- Pagination and filtering logic
- Content moderation and reporting system
- Integration with StorageService and UserService

#### UserService (`services/UserService.ts`)
- User profile management and updates
- Privacy settings validation
- Public profile access control
- Profile fetching with error handling

#### StorageService (`services/StorageService.ts`)
- Image processing and optimization with Sharp
- Firebase Storage upload/download operations
- Thumbnail generation (300x300)
- File cleanup and URL generation
- Support for both emulator and production environments

### Service Integration Pattern

Routes delegate to services using a consistent pattern:

```typescript
// Route handles HTTP concerns
router.post('/upload', middleware, handleAsync(async (req, res) => {
  const result = await photoService.uploadPhoto(req.user, req.body);
  res.status(201).json(result);
}));

// Service handles business logic
class PhotoService {
  async uploadPhoto(user: UserRecord, data: PhotoInput): Promise<ApiResponse> {
    // Validation, storage, database operations, business rules
    return { success: true, data: result };
  }
}
```

## Middleware Architecture

### Authentication (`middleware/auth.ts`)

- **Token Verification**: Validates Firebase ID tokens from Authorization headers
- **User Augmentation**: Adds authenticated user data to request object
- **Error Handling**: Returns 401 for missing/invalid tokens

### Rate Limiting (`middleware/rateLimit.ts`)

- **General API Limits**: 100 requests per 15 minutes per IP
- **Upload Limits**: 10 requests per hour per IP for file uploads  
- **User-based Limits**: Configurable rate limiting by authenticated user UID

### File Upload (`middleware/upload.ts`)

- **Memory Storage**: Uses Multer with memory storage for file handling
- **Image Filtering**: Only allows image file types
- **Size Limits**: 10MB maximum file size, single file uploads
- **Error Handling**: Comprehensive upload error management

## API Routes

### Photos API (`routes/photos.ts`)

**Core Endpoints:**
- `POST /upload-base64` - Upload photos via base64 encoding (React Native friendly)
- `POST /upload` - Upload photos via multipart form data
- `POST /` - Legacy photo creation with URLs
- `GET /` - Get authenticated user's photos with pagination
- `GET /all` - Get all public photos (photo wall) with pagination
- `GET /:photoId` - Get specific photo details
- `PUT /:photoId` - Update photo caption
- `DELETE /:photoId` - Soft delete photos
- `POST /:photoId/report` - Report inappropriate content

**Features:**
- Image processing with Sharp (resize, thumbnail generation)
- Firebase Storage integration with public URL generation
- Pagination support (max 50 items per page)
- Content moderation with reporting system
- Soft deletion with storage cleanup

### Users API (`routes/users.ts`)

**Endpoints:**
- `GET /profile` - Get authenticated user's profile
- `PUT /profile` - Update user profile settings
- `GET /:userId` - Get public user profile (if public)

**Features:**
- Profile privacy controls
- Display name and photo download preferences
- Public/private profile visibility

### Test API (`routes/test.ts`)

**Endpoints:**
- `GET /` - Health check with environment info

## Utility Functions

### Error Handling (`utils/errorHandler.ts`)

- **Async Wrapper**: `handleAsync` for promise-based route handlers
- **Custom Errors**: `NotFoundError` (404) and `AuthorizationError` (403)
- **Error Middleware**: Centralized error response formatting
- **404 Handler**: Not found middleware for unmatched routes

### Validation (`utils/validation.ts`)

**Joi Schemas:**
- `photoUploadSchema` - Photo creation validation
- `photoFileUploadSchema` - File upload validation  
- `photoUpdateSchema` - Photo update validation
- `paginationSchema` - Query parameter validation
- `reportSchema` - Content reporting validation

**Validation Middleware:**
- `validateRequest` - Request body validation
- `validateParams` - URL parameter validation
- `validateQuery` - Query string validation

### Firebase Utilities (`utils/firebaseUtils.ts`)

- **Timestamp Conversion**: Converts Firestore timestamps to ISO strings
- **Deep Object Processing**: Recursive timestamp conversion for nested data

### Storage Utilities (`utils/storageUtils.ts`)

**Image Processing:**
- Sharp-based image resizing (max 1200x1200)
- Thumbnail generation (300x300 crop)
- JPEG compression with quality optimization
- Metadata preservation

**Storage Management:**
- UUID-based file naming
- Organized folder structure (`photos/{userId}/{fileId}`)
- Public URL generation (emulator and production support)
- File deletion for storage cleanup

## Type Definitions

### Core Interfaces (`types/index.ts`)

```typescript
interface User {
  uid: string;
  displayName: string;
  email: string;
  role: 'user' | 'admin';
  status: 'active' | 'deleted' | 'disabled';
  isProfilePublic: boolean;
  // ... timestamps and other fields
}

interface Photo {
  photoId: string;
  userId: string;
  imageURL: string;
  thumbnailURL: string;
  caption: string;
  status: 'active' | 'deleted' | 'disabled';
  // ... dimensions, timestamps, content flags
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    total: number;
    // ... pagination metadata
  };
}
```

## Dependencies

### Production Dependencies
- **Firebase**: `firebase-admin`, `firebase-functions`
- **Express**: `express` with security (`helmet`, `cors`)
- **Validation**: `joi` for schema validation
- **File Processing**: `multer`, `sharp` for image handling
- **Rate Limiting**: `express-rate-limit`
- **Utilities**: `uuid` for unique identifiers

### Development Dependencies
- **TypeScript**: Full TypeScript compilation pipeline
- **Type Definitions**: Complete type coverage for all dependencies

## Build & Deployment

### Scripts
- `npm run build` - TypeScript compilation
- `npm run serve` - Local emulator with hot reload
- `npm run deploy` - Production deployment
- `npm run test` - Test execution

### Configuration
- **TypeScript**: ES2017 target, strict mode, CommonJS modules
- **Node.js**: Version 18 requirement
- **Memory**: 1GB allocation for Cloud Functions
- **Timeout**: 60-second execution limit

## Security Features

- **Authentication**: Firebase ID token validation
- **Rate Limiting**: Multiple tiers of request limiting
- **Input Validation**: Comprehensive Joi schema validation
- **File Security**: Image-only uploads with size limits
- **CORS**: Environment-based origin control
- **Helmet**: Security headers for Express app

## Data Flow

1. **Request Reception**: Express middleware stack processes incoming requests
2. **Authentication**: Firebase token validation and user context injection
3. **Rate Limiting**: Request throttling based on IP and user
4. **Validation**: Input sanitization and schema validation
5. **Business Logic**: Route-specific processing with error handling
6. **Storage Operations**: File uploads and Firebase Storage management
7. **Database Operations**: Firestore read/write with transaction support
8. **Response**: Structured JSON responses with success/error states

## Error Handling Strategy

- **Graceful Degradation**: Non-blocking error handling for secondary operations
- **Structured Responses**: Consistent error format across all endpoints
- **Logging**: Comprehensive error logging for debugging
- **Status Codes**: Appropriate HTTP status codes for different error types
- **Async Safety**: Promise-based error catching with handleAsync wrapper

This architecture provides a robust, scalable foundation for a photo-sharing application with comprehensive security, validation, and error handling mechanisms.