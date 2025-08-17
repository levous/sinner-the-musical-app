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
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.messageService = exports.photoService = exports.userService = exports.storageService = exports.MessageService = exports.PhotoService = exports.UserService = exports.StorageService = void 0;
// Service Exports
var StorageService_1 = require("./StorageService");
Object.defineProperty(exports, "StorageService", { enumerable: true, get: function () { return StorageService_1.StorageService; } });
var UserService_1 = require("./UserService");
Object.defineProperty(exports, "UserService", { enumerable: true, get: function () { return UserService_1.UserService; } });
var PhotoService_1 = require("./PhotoService");
Object.defineProperty(exports, "PhotoService", { enumerable: true, get: function () { return PhotoService_1.PhotoService; } });
var MessageService_1 = require("./MessageService");
Object.defineProperty(exports, "MessageService", { enumerable: true, get: function () { return MessageService_1.MessageService; } });
// Type Exports
__exportStar(require("./types"), exports);
// Service Instances (Singletons)
const StorageService_2 = require("./StorageService");
const UserService_2 = require("./UserService");
const PhotoService_2 = require("./PhotoService");
const MessageService_2 = require("./MessageService");
exports.storageService = new StorageService_2.StorageService();
exports.userService = new UserService_2.UserService();
exports.photoService = new PhotoService_2.PhotoService();
exports.messageService = new MessageService_2.MessageService();
//# sourceMappingURL=index.js.map