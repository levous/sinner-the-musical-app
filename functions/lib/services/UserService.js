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
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const admin = __importStar(require("firebase-admin"));
const types_1 = require("./types");
class UserService {
    async getUserProfile(user) {
        try {
            const db = admin.firestore();
            const userDoc = await db.collection('users').doc(user.uid).get();
            if (!userDoc.exists) {
                throw new types_1.NotFoundError('User profile not found');
            }
            return userDoc.data();
        }
        catch (error) {
            if (error instanceof types_1.NotFoundError) {
                throw error;
            }
            console.error('Error fetching user profile:', error);
            throw new types_1.ServiceError('Failed to fetch user profile', 500);
        }
    }
    async updateUserProfile(user, updates) {
        try {
            const db = admin.firestore();
            const userRef = db.collection('users').doc(user.uid);
            // Validate update fields
            const validUpdates = {};
            if (updates.displayName !== undefined) {
                validUpdates.displayName = updates.displayName;
            }
            if (updates.isProfilePublic !== undefined) {
                validUpdates.isProfilePublic = updates.isProfilePublic;
            }
            if (updates.allowPhotoDownload !== undefined) {
                validUpdates.allowPhotoDownload = updates.allowPhotoDownload;
            }
            validUpdates.updatedAt = admin.firestore.FieldValue.serverTimestamp();
            await userRef.update(validUpdates);
        }
        catch (error) {
            console.error('Error updating user profile:', error);
            throw new types_1.ServiceError('Failed to update user profile', 500);
        }
    }
    async getPublicProfile(userId) {
        try {
            const db = admin.firestore();
            const userDoc = await db.collection('users').doc(userId).get();
            if (!userDoc.exists) {
                throw new types_1.NotFoundError('User not found');
            }
            const user = userDoc.data();
            if (!user.isProfilePublic) {
                throw new types_1.AuthorizationError('This profile is private');
            }
            return user;
        }
        catch (error) {
            if (error instanceof types_1.NotFoundError || error instanceof types_1.AuthorizationError) {
                throw error;
            }
            console.error('Error fetching public profile:', error);
            throw new types_1.ServiceError('Failed to fetch public profile', 500);
        }
    }
    async getUserByUid(uid) {
        try {
            const db = admin.firestore();
            const userDoc = await db.collection('users').doc(uid).get();
            if (!userDoc.exists) {
                throw new types_1.NotFoundError('User not found');
            }
            return userDoc.data();
        }
        catch (error) {
            if (error instanceof types_1.NotFoundError) {
                throw error;
            }
            console.error('Error fetching user by UID:', error);
            throw new types_1.ServiceError('Failed to fetch user', 500);
        }
    }
}
exports.UserService = UserService;
//# sourceMappingURL=UserService.js.map