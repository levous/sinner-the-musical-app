import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Image,
  TextInput,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import _ from 'lodash';
import { ContentReport, Photo, UserMessage } from '../../types';
import { adminApi } from '../../services/api/admin';

type RouteParams = {
  ContentReportItemDetail: {
    report: ContentReport;
  };
};

type ContentReportItemDetailRouteProp = RouteProp<RouteParams, 'ContentReportItemDetail'>;

const ContentReportItemDetail: React.FC = () => {
  const route = useRoute<ContentReportItemDetailRouteProp>();
  const navigation = useNavigation();
  const { report } = route.params;

  const [reportedContent, setReportedContent] = useState<Photo | UserMessage | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewAction, setReviewAction] = useState<'accept' | 'reject' | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');

  useEffect(() => {
    loadReportedContent();
  }, []);

  const loadReportedContent = async () => {
    try {
      setIsLoading(true);
      const response = await adminApi.getReportedContentItem(report);
      console.log('getReportedContentItemResponse', response.data);
      if (response.success && response.data) {
        setReportedContent(response.data);
      }
    } catch (error) {
      console.error('Error loading reported content:', error);
      Alert.alert('Error', 'Failed to load reported content');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReviewReport = async () => {
    if (!reviewAction) return;

    try {
      setIsSubmitting(true);
      
      let notes = reviewNotes.trim();
      const updateNote = reviewAction === 'accept'
          ? 'Accepted via mobile admin'
          : 'Rejected via mobile admin';

      if (notes && notes.length > 0) {
        notes = notes + '\n' + updateNote;
      } else {
        notes = updateNote;
      }

      const result = await adminApi.reviewReport(report.id, {
        action: reviewAction,
        notes: notes
      });

      if (result.success) {
        Alert.alert('Success', `Report ${reviewAction}ed successfully`, [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
      }
    } catch (error) {
      console.error('Error reviewing report:', error);
      Alert.alert('Error', `Failed to ${reviewAction} report. Please try again.`);
    } finally {
      setIsSubmitting(false);
      setShowReviewModal(false);
      setReviewAction(null);
      setReviewNotes('');
    }
  };

  const openReviewModal = (action: 'accept' | 'reject') => {
    setReviewAction(action);
    setShowReviewModal(true);
  };

  const renderReportedContent = () => {
    if (!reportedContent) {
      return (
        <View style={styles.contentContainer}>
          <Text style={styles.contentError}>Content not found or has been removed</Text>
          <Text style={styles.contentError}>{report.contentType}: {report.reportedContentId} ({report.reportedContentParentId}) </Text>
        </View>
      );
    }

    if (report.contentType === 'photo') {
      const photo = reportedContent as Photo;
      return (
        <View style={styles.contentContainer}>
          <Text style={styles.contentTitle}>Reported Photo</Text>
          <Image source={{ uri: photo.imageURL }} style={styles.reportedImage} />
          {photo.caption && (
            <View style={styles.captionContainer}>
              <Text style={styles.captionLabel}>Caption:</Text>
              <Text style={styles.captionText}>{photo.caption}</Text>
            </View>
          )}
          <View style={styles.metaContainer}>
            <Text style={styles.metaText}>By: {photo.userName}</Text>
            <Text style={styles.metaText}>
              Posted: {new Date(photo.createdAt).toLocaleDateString()}
            </Text>
          </View>
        </View>
      );
    } else {
      const message = reportedContent as UserMessage;
      return (
        <View style={styles.contentContainer}>
          <Text style={styles.contentTitle}>Reported Message</Text>
          <View style={styles.messageContainer}>
            <Text style={styles.messageContent}>{message.content}</Text>
          </View>
          <View style={styles.metaContainer}>
            <Text style={styles.metaText}>By: {message.userName}</Text>
            <Text style={styles.metaText}>
              Posted: {new Date(message.createdAt).toLocaleDateString()}
            </Text>
            {message.parentId && (
              <Text style={styles.metaText}>Reply to message</Text>
            )}
          </View>
        </View>
      );
    }
  };

  const renderReportDetails = () => (
    <View style={styles.reportContainer}>
      <Text style={styles.reportTitle}>Report Details</Text>
      
      <View style={styles.reportRow}>
        <Text style={styles.reportLabel}>Reason:</Text>
        <Text style={styles.reportValue}>{_.capitalize(report.reason)}</Text>
      </View>
      
      <View style={styles.reportRow}>
        <Text style={styles.reportLabel}>Reported by:</Text>
        <Text style={styles.reportValue}>{report.reporterUserName}</Text>
      </View>
      
      <View style={styles.reportRow}>
        <Text style={styles.reportLabel}>Reported on:</Text>
        <Text style={styles.reportValue}>
          {new Date(report.reportedAt).toLocaleDateString()} at {new Date(report.reportedAt).toLocaleTimeString()}
        </Text>
      </View>
      
      <View style={styles.reportRow}>
        <Text style={styles.reportLabel}>Review:</Text>
        <View style={[styles.statusBadge, 
          report.reviewStatus === 'pending' ? styles.statusPending :
          report.reviewStatus === 'accepted' ? styles.statusAccepted : styles.statusRejected
        ]}>
          <Text style={styles.statusText}>{report.reviewStatus.toUpperCase()}</Text>
        </View>
      </View>

      {report.notes && (
        <View style={styles.reportRow}>
          <Text style={styles.reportLabel}>Notes:</Text>
          <Text style={styles.reportValue}>{report.notes}</Text>
        </View>
      )}

      {report.reviewedAt && (
        <View style={styles.reportRow}>
          <Text style={styles.reportLabel}>Reviewed:</Text>
          <Text style={styles.reportValue}>
            {new Date(report.reviewedAt).toLocaleDateString()} at {new Date(report.reviewedAt).toLocaleTimeString()}
          </Text>
        </View>
      )}
    </View>
  );

  const renderActionButtons = () => {
    if (report.reviewStatus !== 'pending') {
      return null;
    }

    return (
      <View style={styles.actionContainer}>
        <TouchableOpacity
          style={[styles.actionButton, styles.rejectButton]}
          onPress={() => openReviewModal('reject')}
        >
          <Text style={styles.rejectButtonText}>Reject Report</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.actionButton, styles.acceptButton]}
          onPress={() => openReviewModal('accept')}
        >
          <Text style={styles.acceptButtonText}>Accept & Remove Content</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderReviewModal = () => (
    <Modal
      visible={showReviewModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowReviewModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>
            {reviewAction === 'accept' ? 'Accept Report' : 'Reject Report'}
          </Text>
          
          <Text style={styles.modalDescription}>
            {reviewAction === 'accept' 
              ? 'This will remove the reported content and mark the report as accepted.'
              : 'This will dismiss the report without taking action on the content.'
            }
          </Text>

          <TextInput
            style={styles.notesInput}
            placeholder="Add notes (optional)"
            multiline
            numberOfLines={3}
            value={reviewNotes}
            onChangeText={setReviewNotes}
          />

          <View style={styles.modalActions}>
            <TouchableOpacity
              style={[styles.modalButton, styles.modalCancelButton]}
              onPress={() => {
                setShowReviewModal(false);
                setReviewAction(null);
                setReviewNotes('');
              }}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.modalButton, reviewAction === 'accept' ? styles.modalAcceptButton : styles.modalRejectButton]}
              onPress={handleReviewReport}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.modalActionText}>
                  {reviewAction === 'accept' ? 'Accept' : 'Reject'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading report details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Report Details</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {renderReportedContent()}
        {renderReportDetails()}
        {renderActionButtons()}
      </ScrollView>

      {renderReviewModal()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  backButton: {
    fontSize: 16,
    color: '#007AFF',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1C1C1E',
    flex: 1,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 50,
  },
  scrollContainer: {
    flex: 1,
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
  contentContainer: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  contentTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 16,
  },
  contentError: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  reportedImage: {
    width: '100%',
    height: 300,
    borderRadius: 8,
    marginBottom: 12,
  },
  captionContainer: {
    marginBottom: 12,
  },
  captionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  captionText: {
    fontSize: 14,
    color: '#1C1C1E',
    lineHeight: 20,
  },
  messageContainer: {
    backgroundColor: '#F2F2F7',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  messageContent: {
    fontSize: 16,
    color: '#1C1C1E',
    lineHeight: 22,
  },
  metaContainer: {
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
    paddingTop: 12,
  },
  metaText: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 4,
  },
  reportContainer: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  reportTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 16,
  },
  reportRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  reportLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1C1C1E',
    width: 100,
  },
  reportValue: {
    fontSize: 14,
    color: '#1C1C1E',
    flex: 1,
    lineHeight: 20,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusPending: {
    backgroundColor: '#FF8800',
  },
  statusAccepted: {
    backgroundColor: '#436ee3ff',
  },
  statusRejected: {
    backgroundColor: '#8E8E93',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  actionContainer: {
    marginHorizontal: 16,
    marginBottom: 32,
    gap: 12,
  },
  actionButton: {
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  rejectButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#8E8E93',
  },
  acceptButton: {
    backgroundColor: '#FF3B30',
  },
  rejectButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8E8E93',
  },
  acceptButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    margin: 20,
    borderRadius: 12,
    padding: 20,
    width: '90%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 12,
  },
  modalDescription: {
    fontSize: 16,
    color: '#8E8E93',
    lineHeight: 22,
    marginBottom: 16,
  },
  notesInput: {
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    minHeight: 80,
    textAlignVertical: 'top',
    marginBottom: 20,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalCancelButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#8E8E93',
  },
  modalAcceptButton: {
    backgroundColor: '#FF3B30',
  },
  modalRejectButton: {
    backgroundColor: '#8E8E93',
  },
  modalCancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8E8E93',
  },
  modalActionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

export default ContentReportItemDetail;