import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { UserMessage } from '../../types';
import { useAuth } from '../../store/AuthContext';
import { messagesApi } from '../../services/api/messages';

interface MessageCardProps {
  message: UserMessage;
  onReply?: (messageId: string) => void;
  onEdit?: (message: UserMessage) => void;
  onDelete?: (messageId: string) => void;
  onPress?: (message: UserMessage) => void;
  showReplies?: boolean;
  isReply?: boolean;
}

export const MessageCard: React.FC<MessageCardProps> = ({
  message,
  onReply,
  onEdit,
  onDelete,
  onPress,
  showReplies = true,
  isReply = false,
}) => {
  const { user } = useAuth();
  const [isReporting, setIsReporting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isOwner = user?.uid === message.userId;
  const hasReplies = message.replies && message.replies.length > 0;

  const handleReport = async () => {
    if (isReporting) return;

    Alert.alert(
      'Report Message',
      'Why are you reporting this message?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Inappropriate Content',
          onPress: () => submitReport('inappropriate'),
        },
        {
          text: 'Spam',
          onPress: () => submitReport('spam'),
        },
        {
          text: 'Harassment',
          onPress: () => submitReport('harassment'),
        },
      ]
    );
  };

  const submitReport = async (reason: string) => {
    setIsReporting(true);
    try {
      console.log('Reporting message:', message.id, 'Reason:', reason, "parentId: ", message.parentId );
      await messagesApi.reportMessage(message.id, {
        parentId: message.parentId ?? undefined,
        reason,
        notes: '',
      });
      Alert.alert('Success', 'Message has been reported successfully.');
    } catch (error) {
      Alert.alert('Error', 'Failed to report message. Please try again.');
    } finally {
      setIsReporting(false);
    }
  };

  const handleDelete = async () => {
    Alert.alert(
      'Delete Message',
      'Are you sure you want to delete this message? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: confirmDelete,
        },
      ]
    );
  };

  const confirmDelete = async () => {
    setIsDeleting(true);
    try {
      await messagesApi.deleteMessage(message.id);
      onDelete?.(message.id);
      Alert.alert('Success', 'Message deleted successfully.');
    } catch (error) {
      Alert.alert('Error', 'Failed to delete message. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  const formatDate = (dateString: Date | string) => {
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
      
      if (diffInSeconds < 60) {
        return 'just now';
      } else if (diffInSeconds < 3600) {
        const minutes = Math.floor(diffInSeconds / 60);
        return `${minutes}m ago`;
      } else if (diffInSeconds < 86400) {
        const hours = Math.floor(diffInSeconds / 3600);
        return `${hours}h ago`;
      } else if (diffInSeconds < 2592000) {
        const days = Math.floor(diffInSeconds / 86400);
        return `${days}d ago`;
      } else {
        return date.toLocaleDateString();
      }
    } catch {
      return 'Unknown time';
    }
  };

  return (
    <TouchableOpacity
      style={[styles.container, isReply && styles.replyContainer]}
      onPress={() => onPress?.(message)}
      activeOpacity={0.7}
    >
      {/* Main message content */}
      <View style={styles.messageContent}>
        <View style={styles.header}>
          <Text style={styles.userName}>{message.userName}</Text>
          <Text style={styles.timestamp}>
            {formatDate(message.createdAt)}
          </Text>
        </View>
        
        <Text style={styles.content}>{message.content}</Text>
        
        {message.updatedAt !== message.createdAt && (
          <Text style={styles.editedLabel}>edited</Text>
        )}
      </View>

      {/* Action buttons */}
      <View style={styles.actions}>
        {!isReply && (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => onReply?.(message.id)}
          >
            <Text style={styles.actionText}>Reply</Text>
          </TouchableOpacity>
        )}

        {isOwner && (
          <>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => onEdit?.(message)}
            >
              <Text style={styles.actionText}>Edit</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.deleteButton]}
              onPress={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <ActivityIndicator size="small" color="#ff4444" />
              ) : (
                <Text style={[styles.actionText, styles.deleteText]}>Delete</Text>
              )}
            </TouchableOpacity>
          </>
        )}

        {!isOwner && (
          <TouchableOpacity
            style={[styles.actionButton, styles.reportButton]}
            onPress={handleReport}
            disabled={isReporting}
          >
            {isReporting ? (
              <ActivityIndicator size="small" color="#ff8800" />
            ) : (
              <Text style={[styles.actionText, styles.reportText]}>Report</Text>
            )}
          </TouchableOpacity>
        )}
      </View>

      {/* Replies indicator */}
      {showReplies && hasReplies && (
        <View style={styles.repliesIndicator}>
          <Text style={styles.repliesText}>
            {message.replies.length} {message.replies.length === 1 ? 'reply' : 'replies'}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginVertical: 4,
    marginHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  replyContainer: {
    marginLeft: 32,
    backgroundColor: '#F8F9FA',
    borderLeftWidth: 3,
    borderLeftColor: '#007AFF',
  },
  messageContent: {
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  userName: {
    fontSize: 16,
    fontWeight: 'thin',
    color: '#8E8E93',
  },
  timestamp: {
    fontSize: 12,
    color: '#8E8E93',
  },
  content: {
    fontSize: 16,
    lineHeight: 22,
    color: '#1C1C1E',
  },
  editedLabel: {
    fontSize: 12,
    color: '#8E8E93',
    fontStyle: 'italic',
    marginTop: 4,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 12,
    marginBottom: 4,
  },
  actionText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
  deleteButton: {
    backgroundColor: 'transparent',
  },
  deleteText: {
    color: '#FF3B30',
  },
  reportButton: {
    backgroundColor: 'transparent',
  },
  reportText: {
    color: '#FF8800',
  },
  repliesIndicator: {
    position: 'absolute',
    bottom: 16,
    right: 20,
  },
  repliesText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
});