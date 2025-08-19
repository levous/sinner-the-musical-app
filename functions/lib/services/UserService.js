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
const firebaseUtils_1 = require("../utils/firebaseUtils");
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
    async getAllUsers(pagination, searchQuery) {
        try {
            const db = admin.firestore();
            const { page = 1, limit = 20 } = pagination;
            const pageNum = Math.max(1, page);
            const limitNum = Math.min(50, Math.max(1, limit));
            const offset = (pageNum - 1) * limitNum;
            let query = db.collection('users')
                .where('status', '==', 'active')
                .where('isProfilePublic', '==', true);
            // Apply search filter if provided
            if (searchQuery && searchQuery.trim().length > 0) {
                const searchTerm = searchQuery.trim().toLowerCase();
                // Note: This is a simple search. For better search functionality, 
                // consider using Algolia or similar search service
                query = query.where('displayName', '>=', searchTerm)
                    .where('displayName', '<=', searchTerm + '\uf8ff');
            }
            const [snapshot, totalSnapshot] = await Promise.all([
                query
                    .orderBy('displayName')
                    .offset(offset)
                    .limit(limitNum)
                    .get(),
                query.count().get()
            ]);
            const users = snapshot.docs.map(doc => (Object.assign({ uid: doc.id }, (0, firebaseUtils_1.convertTimestamps)(doc.data()))));
            const total = totalSnapshot.data().count;
            const totalPages = Math.ceil(total / limitNum);
            return {
                success: true,
                data: users,
                pagination: {
                    page: pageNum,
                    limit: limitNum,
                    total,
                    totalPages,
                    hasNext: pageNum < totalPages,
                    hasPrev: pageNum > 1
                }
            };
        }
        catch (error) {
            console.error('Error fetching all users:', error);
            throw new types_1.ServiceError('Failed to fetch users', 500);
        }
    }
    async searchUsers(searchQuery, pagination) {
        try {
            if (!searchQuery || searchQuery.trim().length === 0) {
                return this.getAllUsers(pagination);
            }
            const db = admin.firestore();
            const { page = 1, limit = 20 } = pagination;
            const pageNum = Math.max(1, page);
            const limitNum = Math.min(50, Math.max(1, limit));
            const offset = (pageNum - 1) * limitNum;
            const searchTerm = searchQuery.trim().toLowerCase();
            // Search by display name and email
            const [displayNameSnapshot, emailSnapshot] = await Promise.all([
                db.collection('users')
                    .where('status', '==', 'active')
                    .where('isProfilePublic', '==', true)
                    .where('displayName', '>=', searchTerm)
                    .where('displayName', '<=', searchTerm + '\uf8ff')
                    .orderBy('displayName')
                    .limit(limitNum)
                    .get(),
                db.collection('users')
                    .where('status', '==', 'active')
                    .where('isProfilePublic', '==', true)
                    .where('email', '>=', searchTerm)
                    .where('email', '<=', searchTerm + '\uf8ff')
                    .orderBy('email')
                    .limit(limitNum)
                    .get()
            ]);
            // Combine results and remove duplicates
            const userMap = new Map();
            displayNameSnapshot.docs.forEach(doc => {
                const userData = Object.assign({ uid: doc.id }, (0, firebaseUtils_1.convertTimestamps)(doc.data()));
                userMap.set(doc.id, userData);
            });
            emailSnapshot.docs.forEach(doc => {
                if (!userMap.has(doc.id)) {
                    const userData = Object.assign({ uid: doc.id }, (0, firebaseUtils_1.convertTimestamps)(doc.data()));
                    userMap.set(doc.id, userData);
                }
            });
            const users = Array.from(userMap.values())
                .sort((a, b) => a.displayName.localeCompare(b.displayName))
                .slice(offset, offset + limitNum);
            const total = userMap.size;
            const totalPages = Math.ceil(total / limitNum);
            return {
                success: true,
                data: users,
                pagination: {
                    page: pageNum,
                    limit: limitNum,
                    total,
                    totalPages,
                    hasNext: pageNum < totalPages,
                    hasPrev: pageNum > 1
                }
            };
        }
        catch (error) {
            console.error('Error searching users:', error);
            throw new types_1.ServiceError('Failed to search users', 500);
        }
    }
}
exports.UserService = UserService;
//# sourceMappingURL=UserService.js.map