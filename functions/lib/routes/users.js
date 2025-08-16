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
exports.UserData = exports.usersRouter = void 0;
const express = __importStar(require("express"));
console.log('Loading users.ts');
const admin = __importStar(require("firebase-admin"));
const auth_1 = require("../middleware/auth");
class UserData {
    constructor(uid) {
        this.uid = uid;
    }
    async fetchProfile() {
        const db = admin.firestore();
        const userDoc = await db.collection('users').doc(this.uid).get();
        if (!userDoc.exists) {
            throw new Error('User not found');
        }
        return userDoc.data();
    }
}
exports.UserData = UserData;
const router = express.Router();
// Get own profile
router.get('/profile', auth_1.authenticateUser, async (req, res) => {
    try {
        const userData = new UserData(req.user.uid);
        const user = await userData.fetchProfile();
        return res.json(user);
    }
    catch (error) {
        console.error('Error fetching user profile:', error);
        if (error instanceof Error) {
            if (error.message === 'User not found') {
                return res.status(404).send('User not found');
            }
            return res.status(500).send(error.message);
        }
        return res.status(500).send('Unknown error');
    }
});
// Update own profile
router.put('/profile', auth_1.authenticateUser, async (req, res) => {
    try {
        const db = admin.firestore();
        const user = req.user;
        const { displayName, isProfilePublic, allowPhotoDownload } = req.body;
        const userRef = db.collection('users').doc(user.uid);
        await userRef.update({
            displayName,
            isProfilePublic,
            allowPhotoDownload,
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        return res.json({ message: 'Profile updated successfully' });
    }
    catch (error) {
        console.error('Error updating user profile:', error);
        return res.status(500).send('Internal Server Error');
    }
});
// Get public user profile
router.get('/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const userData = new UserData(userId);
        const user = await userData.fetchProfile();
        if (!user.isProfilePublic) {
            return res.status(403).send('This profile is private');
        }
        return res.json(user);
    }
    catch (error) {
        console.error('Error fetching user profile:', error);
        return res.status(500).send('Internal Server Error');
    }
});
exports.usersRouter = router;
//# sourceMappingURL=users.js.map