import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  RefreshControl,
  Alert,
  TouchableOpacity,
  Text,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { UserMessage } from '../../types';
import { messagesApi } from '../../services/api/messages';
import { MessageCard } from '../../components/messages/MessageCard';
import { MessageComposer } from '../../components/messages/MessageComposer';
import { useAuth } from '../../store/AuthContext';

const MessageForumScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [messages, setMessages] = useState<UserMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMorePages, setHasMorePages] = useState(true);
  const [showComposer, setShowComposer] = useState(false);
  const [editingMessage, setEditingMessage] = useState<UserMessage | null>(null);

  const pageSize = 20;

  const loadMessages = useCallback(async (page = 1, append = false) => {
    try {
      const response = await messagesApi.getAllMessages(page, pageSize);
      
      if (response.success && response.data) {
        const newMessages = response.data;
        
        if (append) {
          setMessages(prev => [...prev, ...newMessages]);
        } else {
          setMessages(newMessages);
        }
        
        setHasMorePages(response.pagination?.hasNext || false);
        setCurrentPage(page);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load messages. Please try again.');
    }
  }, [pageSize]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await loadMessages(1, false);
    setIsRefreshing(false);
  }, [loadMessages]);

  const handleLoadMore = useCallback(async () => {
    if (isLoadingMore || !hasMorePages) return;
    
    setIsLoadingMore(true);
    await loadMessages(currentPage + 1, true);
    setIsLoadingMore(false);
  }, [isLoadingMore, hasMorePages, currentPage, loadMessages]);

  const handleMessagePress = (message: UserMessage) => {
    // Navigate to message detail screen to show thread view
    navigation.navigate('MessageDetail', { messageId: message.id });
  };

  const handleReply = (messageId: string) => {
    navigation.navigate('MessageDetail', { messageId, focusReply: true });
  };

  const handleEdit = (message: UserMessage) => {
    setEditingMessage(message);
  };

  const handleDelete = useCallback((messageId: string) => {
    setMessages(prev => prev.filter(msg => msg.id !== messageId));
  }, []);

  const handleMessageSent = useCallback(() => {
    setShowComposer(false);
    setEditingMessage(null);
    handleRefresh();
  }, [handleRefresh]);

  const handleCancelEdit = () => {
    setEditingMessage(null);
  };

  useEffect(() => {
    const initializeScreen = async () => {
      setIsLoading(true);
      await loadMessages(1, false);
      setIsLoading(false);
    };

    initializeScreen();
  }, [loadMessages]);

  const renderMessage = ({ item }: { item: UserMessage }) => (
    <MessageCard
      message={item}
      onPress={handleMessagePress}
      onReply={handleReply}
      onEdit={handleEdit}
      onDelete={handleDelete}
      showReplies={true}
    />
  );

  const renderFooter = () => {
    if (!isLoadingMore) return null;
    
    return (
      <View style={styles.loadingFooter}>
        <ActivityIndicator size="small" color="#007AFF" />
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateTitle}>No Messages Yet</Text>
      <Text style={styles.emptyStateText}>
        Be the first to start a conversation! Share your thoughts about the show.
      </Text>
      <TouchableOpacity
        style={styles.composeButton}
        onPress={() => setShowComposer(true)}
      >
        <Text style={styles.composeButtonText}>Start Conversation</Text>
      </TouchableOpacity>
    </View>
  );

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading messages...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Community Forum</Text>
        <TouchableOpacity
          style={styles.newMessageButton}
          onPress={() => setShowComposer(true)}
        >
          <Text style={styles.newMessageButtonText}>New Message</Text>
        </TouchableOpacity>
      </View>

      {/* Messages List */}
      <FlatList
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.1}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={messages.length === 0 ? styles.emptyContainer : undefined}
        showsVerticalScrollIndicator={false}
        style={styles.flatList}
      />

      {/* Message Composer Modal */}
      {(showComposer || editingMessage) && (
        <View style={styles.composerOverlay}>
          <MessageComposer
            onMessageSent={handleMessageSent}
            onCancel={editingMessage ? handleCancelEdit : () => setShowComposer(false)}
            autoFocus={true}
            isEditing={!!editingMessage}
            initialContent={editingMessage?.content}
            messageId={editingMessage?.id}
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
  flatList: {
     paddingTop: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1C1C1E',
  },
  newMessageButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  newMessageButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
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
  loadingFooter: {
    padding: 20,
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyStateTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1C1C1E',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyStateText: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  composeButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  composeButtonText: {
    color: '#FFFFFF',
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

export default MessageForumScreen;