// Service Exports
export { StorageService } from './StorageService';
export { UserService } from './UserService';
export { PhotoService } from './PhotoService';

// Type Exports
export * from './types';

// Service Instances (Singletons)
import { StorageService } from './StorageService';
import { UserService } from './UserService';
import { PhotoService } from './PhotoService';

export const storageService = new StorageService();
export const userService = new UserService();
export const photoService = new PhotoService();