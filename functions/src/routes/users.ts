import * as express from 'express';
console.log('Loading users.ts');
import * as admin from 'firebase-admin';
import { authenticateUser } from '../middleware/auth';
import { User } from '../types';

class UserData {
  uid: string;
  constructor(uid: string) {
    this.uid = uid;
  }
  async fetchProfile() : Promise<User> {
    const db = admin.firestore();
    const userDoc = await db.collection('users').doc(this.uid).get();
    if (!userDoc.exists) {
      throw new Error('User not found');
    }
    return userDoc.data() as User;
  }
}

const router = express.Router();

// Get own profile
router.get('/profile', authenticateUser, async (req, res) => {
  try {
    const userData = new UserData((req as any).user.uid);
    const user = await userData.fetchProfile();
    
    return res.json(user);
  } catch (error) {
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
router.put('/profile', authenticateUser, async (req, res) => {
  try {
    const db = admin.firestore();
    const user = (req as any).user;
    const { displayName, isProfilePublic, allowPhotoDownload } = req.body;
    const userRef = db.collection('users').doc(user.uid);
    await userRef.update({
      displayName,
      isProfilePublic,
      allowPhotoDownload,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    return res.json({ message: 'Profile updated successfully' });
  } catch (error) {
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
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return res.status(500).send('Internal Server Error');
  }
});

export const usersRouter = router;
export { UserData };