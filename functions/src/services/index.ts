// Service Exports
export { StorageService } from './StorageService';
export { UserService } from './UserService';
export { PhotoService } from './PhotoService';
export { MessageService } from './MessageService';
export { AdminService } from './AdminService';

// Type Exports
export * from './types';

// Service Instances (Singletons)
import { StorageService } from './StorageService';
import { UserService } from './UserService';
import { PhotoService } from './PhotoService';
import { MessageService } from './MessageService';
import { AdminService } from './AdminService';

export const storageService = new StorageService();
export const userService = new UserService();
export const photoService = new PhotoService();
export const messageService = new MessageService();
export const adminService = new AdminService();