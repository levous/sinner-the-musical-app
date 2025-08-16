import firebase from '@react-native-firebase/app';
import getAuth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import firestore, { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import storage from '@react-native-firebase/storage';

// Emulator configuration
const USE_EMULATOR = __DEV__ && process.env.USE_EMULATOR !== 'false';
const EMULATOR_HOST = '127.0.0.1'; // Use 127.0.0.1 for React Native

// Connect to emulators in development
if (USE_EMULATOR) {
  // Only connect to emulators once
  if (!firebase.app().options.projectId?.includes('demo-')) {
    console.log('🔥 Connecting to Firebase Emulators...');
    
    // Auth emulator
    getAuth().useEmulator(`http://${EMULATOR_HOST}:9099`);
    
    // Firestore emulator  
    firestore().useEmulator(EMULATOR_HOST, 8080);
    
    // Storage emulator
    storage().useEmulator(EMULATOR_HOST, 9199);
    
    console.log('✅ Firebase Emulators connected');
    console.log(`🔒 Auth: http://${EMULATOR_HOST}:9099`);
    console.log(`🗄️  Firestore: ${EMULATOR_HOST}:8080`);
    console.log(`📦 Storage: ${EMULATOR_HOST}:9199`);
  }
}

// Lazy initialization functions
export const getFirestore = () => firestore();
export const getStorage = () => storage();

// Legacy exports with lazy initialization
let _authInstance: any = null;
let _firestoreInstance: any = null;
let _storageInstance: any = null;

export const auth_instance = new Proxy({} as any, {
  get: (target, prop) => {
    if (!_authInstance) {
      _authInstance = getAuth();
    }
    return _authInstance[prop];
  }
});

export const firestore_instance = new Proxy({} as any, {
  get: (target, prop) => {
    if (!_firestoreInstance) {
      _firestoreInstance = firestore();
    }
    return _firestoreInstance[prop];
  }
});

export const storage_instance = new Proxy({} as any, {
  get: (target, prop) => {
    if (!_storageInstance) {
      _storageInstance = storage();
    }
    return _storageInstance[prop];
  }
});

export type User = FirebaseAuthTypes.User;
export type DocumentSnapshot = FirebaseFirestoreTypes.DocumentSnapshot;
export type QueryDocumentSnapshot = FirebaseFirestoreTypes.QueryDocumentSnapshot;
export type DocumentReference = FirebaseFirestoreTypes.DocumentReference;
export type CollectionReference = FirebaseFirestoreTypes.CollectionReference;
export type Query = FirebaseFirestoreTypes.Query;
export type Timestamp = FirebaseFirestoreTypes.Timestamp;

export default firebase;