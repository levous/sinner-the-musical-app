import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { messagesApi } from '../../services/api/messages';

interface MessageComposerProps {
  onMessageSent?: () => void;
  placeholder?: string;
  autoFocus?: boolean;
  parentMessageId?: string; // For replies
  isReply?: boolean;
  onCancel?: () => void;
  initialContent?: string; // For editing
  messageId?: string; // For editing
  isEditing?: boolean;
}

export const MessageComposer: React.FC<MessageComposerProps> = ({
  onMessageSent,
  placeholder = "What's on your mind?",
  autoFocus = false,
  parentMessageId,
  isReply = false,
  onCancel,
  initialContent = '',
  messageId,
  isEditing = false,
}) => {
  const [content, setContent] = useState(initialContent);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const maxLength = 1000;
  const remainingChars = maxLength - content.length;
  const isContentValid = content.trim().length > 0 && content.length <= maxLength;

  const handleSubmit = async () => {
    if (!isContentValid || isSubmitting) return;

    setIsSubmitting(true);
    try {
      if (isEditing && messageId) {
        // Update existing message
        await messagesApi.updateMessage(messageId, { content: content.trim() });
        Alert.alert('Success', 'Message updated successfully');
      } else if (isReply && parentMessageId) {
        // Create reply
        await messagesApi.replyToMessage(parentMessageId, { content: content.trim() });
        Alert.alert('Success', 'Reply posted successfully');
      } else {
        // Create new message
        await messagesApi.createMessage({ content: content.trim() });
        Alert.alert('Success', 'Message posted successfully');
      }

      setContent('');
      onMessageSent?.();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An error occurred';
      Alert.alert('Error', errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    setContent(initialContent);
    onCancel?.();
  };

  const getButtonText = () => {
    if (isEditing) return 'Update';
    if (isReply) return 'Reply';
    return 'Post';
  };

  const getTitle = () => {
    if (isEditing) return 'Edit Message';
    if (isReply) return 'Reply to Message';
    return 'New Message';
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.composerContainer}>
        <Text style={styles.title}>{getTitle()}</Text>
        
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            placeholder={placeholder}
            placeholderTextColor="#8E8E93"
            value={content}
            onChangeText={setContent}
            multiline
            maxLength={maxLength}
            autoFocus={autoFocus}
            textAlignVertical="top"
          />
          
          <View style={styles.characterCount}>
            <Text
              style={[
                styles.characterCountText,
                remainingChars < 100 && styles.characterCountWarning,
                remainingChars < 0 && styles.characterCountError,
              ]}
            >
              {remainingChars} characters remaining
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={handleCancel}
            disabled={isSubmitting}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.button,
              styles.submitButton,
              !isContentValid && styles.submitButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={!isContentValid || isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.submitButtonText}>{getButtonText()}</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
  },
  composerContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    margin: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 16,
  },
  inputContainer: {
    marginBottom: 16,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    minHeight: 120,
    maxHeight: 200,
    color: '#1C1C1E',
    backgroundColor: '#FFFFFF',
  },
  characterCount: {
    alignItems: 'flex-end',
    marginTop: 8,
  },
  characterCountText: {
    fontSize: 12,
    color: '#8E8E93',
  },
  characterCountWarning: {
    color: '#FF8800',
  },
  characterCountError: {
    color: '#FF3B30',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  button: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    minWidth: 80,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#8E8E93',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8E8E93',
  },
  submitButton: {
    backgroundColor: '#007AFF',
  },
  submitButtonDisabled: {
    backgroundColor: '#C7C7CC',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});