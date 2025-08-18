"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.onPhotoCreate = exports.onUserCreate = exports.helloWorld = exports.api = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const photos_1 = require("./routes/photos");
const users_1 = require("./routes/users");
const test_1 = require("./routes/test");
const messages_1 = __importDefault(require("./routes/messages"));
const admin_1 = require("./routes/admin");
const errorHandler_1 = require("./utils/errorHandler");
admin.initializeApp();
// API Express App (routed to "/api")
const app = (0, express_1.default)();
// Security middleware
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({
    origin: process.env.NODE_ENV === 'production'
        ? ['https://yourapp.com'] // Replace with your actual domain
        : true, // Allow all origins in development
    credentials: true
}));
// Body parsing middleware
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development'
    });
});
// API Routes (route from base "/api")
app.use('/test', test_1.testRouter);
app.use('/photos', photos_1.photosRouter);
app.use('/users', users_1.usersRouter);
app.use('/messages', messages_1.default);
app.use('/admin', admin_1.adminRouter);
// Error handling
app.use(errorHandler_1.notFoundHandler);
app.use(errorHandler_1.errorHandler);
// Export the API as a Cloud Function
exports.api = functions.runWith({
    timeoutSeconds: 60,
    memory: '1GB'
}).https.onRequest(app);
// Keep existing Cloud Functions
const firestore = admin.firestore();
exports.helloWorld = functions.https.onRequest((request, response) => {
    functions.logger.info('Hello logs!', { structuredData: true });
    response.send('Hello from Firebase!');
});
exports.onUserCreate = functions.auth.user().onCreate(async (user) => {
    var _a;
    const userRef = firestore.collection('users').doc(user.uid);
    return userRef.set({
        uid: user.uid,
        displayName: user.displayName || ((_a = user.email) === null || _a === void 0 ? void 0 : _a.split('@')[0]) || 'User',
        email: user.email,
        profilePhotoURL: user.photoURL || '',
        role: 'user',
        status: 'active',
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        isProfilePublic: true,
        allowPhotoDownload: true,
    });
});
exports.onPhotoCreate = functions.firestore
    .document('photos/{photoId}')
    .onCreate(async (snap, context) => {
    const photoData = snap.data();
    functions.logger.info('New photo created', {
        photoId: context.params.photoId,
        userId: photoData.userId,
    });
    return null;
});
//# sourceMappingURL=index.js.map