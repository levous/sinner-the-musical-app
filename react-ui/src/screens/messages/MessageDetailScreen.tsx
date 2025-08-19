import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Text,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { UserMessage } from '../../types';
import { messagesApi } from '../../services/api/messages';
import { MessageCard } from '../../components/messages/MessageCard';
import { ReplyCard } from '../../components/messages/ReplyCard';
import { MessageComposer } from '../../components/messages/MessageComposer';
import { useAuth } from '../../store/AuthContext';

interface RouteParams {
  messageId: string;
  focusReply?: boolean;
}

export const MessageDetailScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { messageId, focusReply = false } = route.params as RouteParams;
  const { user } = useAuth();

  const [message, setMessage] = useState<UserMessage | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showReplyComposer, setShowReplyComposer] = useState(focusReply);
  const [editingMessage, setEditingMessage] = useState<UserMessage | null>(null);
  const [editingReply, setEditingReply] = useState<UserMessage | null>(null);

  const loadMessage = useCallback(async () => {
    try {
      const response = await messagesApi.getMessageById(messageId);
      
      if (response.success && response.data) {
        setMessage(response.data);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load message. Please try again.');
      navigation.goBack();
    }
  }, [messageId, navigation]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await loadMessage();
    setIsRefreshing(false);
  }, [loadMessage]);

  const handleReply = () => {
    setShowReplyComposer(true);
  };

  const handleEditMessage = (messageToEdit: UserMessage) => {
    if (messageToEdit.parentId) {
      setEditingReply(messageToEdit);
    } else {
      setEditingMessage(messageToEdit);
    }
  };

  const handleDeleteMessage = useCallback((deletedMessageId: string) => {
    if (!message) return;

    if (deletedMessageId === message.id) {
      // Main message was deleted, go back
      navigation.goBack();
    } else {
      // A reply was deleted, update the replies array
      setMessage(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          replies: prev.replies.filter(reply => reply.id !== deletedMessageId)
        };
      });
    }
  }, [message, navigation]);

  const handleMessageSent = useCallback(() => {
    setShowReplyComposer(false);
    setEditingMessage(null);
    setEditingReply(null);
    handleRefresh();
  }, [handleRefresh]);

  const handleCancelComposer = () => {
    setShowReplyComposer(false);
    setEditingMessage(null);
    setEditingReply(null);
  };

  useEffect(() => {
    const initializeScreen = async () => {
      setIsLoading(true);
      await loadMessage();
      setIsLoading(false);
    };

    initializeScreen();
  }, [loadMessage]);

  useEffect(() => {
    // Set header title
    navigation.setOptions({
      title: 'Message Thread',
      headerRight: () => (
        <TouchableOpacity
          style={styles.headerButton}
          onPress={handleReply}
        >
          <Text style={styles.headerButtonText}>Reply</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading message...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!message) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Message Not Found</Text>
          <Text style={styles.errorText}>
            This message may have been deleted or you don't have permission to view it.
          </Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Main Message */}
        <MessageCard
          message={message}
          onReply={handleReply}
          onEdit={handleEditMessage}
          onDelete={handleDeleteMessage}
          showReplies={false}
        />

        {/* Replies Section */}
        {message.replies && message.replies.length > 0 && (
          <View style={styles.repliesSection}>
            <View style={styles.repliesHeader}>
              <Text style={styles.repliesTitle}>
                {message.replies.length} {message.replies.length === 1 ? 'Reply' : 'Replies'}
              </Text>
            </View>
            
            {message.replies.map((reply) => (
              <ReplyCard
                key={reply.id}
                reply={reply}
                onEdit={handleEditMessage}
                onDelete={handleDeleteMessage}
              />
            ))}


          </View>
        )}

        {/* Empty replies state */}
        {(!message.replies || message.replies.length === 0) && (
          <View style={styles.noRepliesContainer}>
            <Text style={styles.noRepliesText}>No replies yet</Text>
            <TouchableOpacity
              style={styles.firstReplyButton}
              onPress={handleReply}
            >
              <Text style={styles.firstReplyButtonText}>Be the first to reply</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Reply Button */}
      <View style={styles.replyButtonContainer}>
        <TouchableOpacity
          style={styles.replyButton}
          onPress={handleReply}
        >
          <Text style={styles.replyButtonText}>Reply to Message</Text>
        </TouchableOpacity>
      </View>

      {/* Composers */}
      {(showReplyComposer || editingMessage || editingReply) && (
        <View style={styles.composerOverlay}>
          <MessageComposer
            onMessageSent={handleMessageSent}
            onCancel={handleCancelComposer}
            autoFocus={true}
            isReply={showReplyComposer || !!editingReply}
            parentMessageId={showReplyComposer ? messageId : undefined}
            isEditing={!!(editingMessage || editingReply)}
            initialContent={(editingMessage || editingReply)?.content}
            messageId={(editingMessage || editingReply)?.id}
          />
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  scrollView: {
    flex: 1,
    paddingTop: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#8E8E93',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1C1C1E',
    marginBottom: 8,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  backButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  repliesSection: {
    marginTop: 8,
    marginBottom: 16,
  },
  repliesHeader: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  repliesTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  noRepliesContainer: {
    padding: 32,
    alignItems: 'center',
  },
  noRepliesText: {
    fontSize: 16,
    color: '#8E8E93',
    marginBottom: 16,
  },
  firstReplyButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  firstReplyButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  replyButtonContainer: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
  },
  replyButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  replyButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  headerButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  headerButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  composerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
  },
});

export default MessageDetailScreen;