import firebase from '@react-native-firebase/app';
import getAuth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import firestore, { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import storage, { FirebaseStorageTypes } from '@react-native-firebase/storage';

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