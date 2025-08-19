import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import _ from 'lodash';
import { useAdmin } from '../../store/AdminContext';
import { adminApi } from '../../services/api/admin';
import { ContentReport } from '../../types';

const AdminScreen: React.FC = () => {
  const navigation = useNavigation();
  const { isAdmin, isCheckingAdmin } = useAdmin();
  const [reports, setReports] = useState<ContentReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMorePages, setHasMorePages] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'pending' | 'photo' | 'userMessage'>('pending');

  const pageSize = 20;

  const loadReports = useCallback(async (page = 1, append = false) => {
    try {
      const params: any = { page, limit: pageSize };
      
      if (selectedFilter === 'pending') {
        params.status = 'pending';
      } else if (selectedFilter === 'photo' || selectedFilter === 'userMessage') {
        params.contentType = selectedFilter;
      }
      
      const response = await adminApi.getContentReports(params);
      
      if (response.success && response.data) {
        const newReports = response.data;
        
        if (append) {
          setReports(prev => [...prev, ...newReports]);
        } else {
          setReports(newReports);
        }
        
        setHasMorePages(response.pagination?.hasNext || false);
        setCurrentPage(page);
      }
    } catch (error) {
      console.error('Error loading reports:', error);
      Alert.alert('Error', 'Failed to load reports. Please try again.');
    }
  }, [selectedFilter, pageSize]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await loadReports(1, false);
    setIsRefreshing(false);
  }, [loadReports]);

  const handleLoadMore = useCallback(async () => {
    if (isLoadingMore || !hasMorePages) return;
    
    setIsLoadingMore(true);
    await loadReports(currentPage + 1, true);
    setIsLoadingMore(false);
  }, [isLoadingMore, hasMorePages, currentPage, loadReports]);

  const handleReviewReport = async (reportId: string, action: 'accept' | 'reject') => {
    try {

      const result = await adminApi.reviewReport(reportId, { 
        action,
        notes: `${action === 'accept' ? 'Accepted' : 'Rejected'} via mobile admin` 
      });

      console.log('Review report result:', result);
      
      const updatedReports = reports.map(report => {
        if (report.id === result.reportId) {
          return {
            ...report,
            reviewStatus: result.status
          };
        }
        return report;
      });
      
      Alert.alert('Success', `Report ${action}ed successfully`);
      // Remove the reviewed report from the list
      setReports(updatedReports);
      
    } catch (error) {
      console.error('Error reviewing report:', error);
      Alert.alert('Error', `Failed to ${action} report. Please try again.`);
    }
  };

  const handleNavigateToReportDetail = (report: ContentReport) => {
    navigation.navigate('ContentReportItemDetail', { report });
  };

  const confirmReviewReport = (report: ContentReport, action: 'accept' | 'reject') => {
    const actionText = action === 'accept' ? 'accept' : 'reject';
    const contentType = report.contentType === 'photo' ? 'photo' : 'message';
    
    Alert.alert(
      `${action.charAt(0).toUpperCase() + action.slice(1)} Report`,
      `Are you sure you want to ${actionText} this ${contentType} report?\n\nReason: ${report.reason}\n\nThe content will ${action === 'accept' ? 'be REMOVED from the platform.' : 'remain on the platform.'}`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: action.charAt(0).toUpperCase() + action.slice(1), 
          style: action === 'accept' ? 'destructive' : 'default',
          onPress: () => handleReviewReport(report.id, action)
        }
      ]
    );
  };

  useEffect(() => {
    const initializeScreen = async () => {
      if (isAdmin) {
        setIsLoading(true);
        await loadReports(1, false);
        setIsLoading(false);
      }
    };

    if (!isCheckingAdmin) {
      initializeScreen();
    }
  }, [isAdmin, isCheckingAdmin, loadReports]);

  const renderReport = ({ item }: { item: ContentReport }) => (
    <TouchableOpacity 
      style={styles.reportCard}
      onPress={() => handleNavigateToReportDetail(item)}
      activeOpacity={0.7}
    >
      <View style={styles.reportHeader}>
        <View style={styles.reportMeta}>
          <Text style={styles.reportType}>
            {item.contentType === 'photo' ? '📷 Photo' : '💬 Message'}
          </Text>
          <Text style={styles.reportDate}>
            {new Date(item.reportedAt).toLocaleDateString()}
          </Text>
        </View>
        <View>
          <View style={styles.statusContainer}>
            <Text style={styles.statusLabel}>Review</Text>
            <View style={[styles.statusBadge, 
              item.reviewStatus === 'pending' ? styles.statusPending :
              item.reviewStatus === 'accepted' ? styles.statusAccepted : styles.statusRejected
            ]}>
              <Text style={styles.statusText}>{item.reviewStatus.toUpperCase()}</Text>
            </View>
          </View>
          <Text style={styles.statusSubText}>
          {
            item.reviewStatus === 'pending' ? '' : item.reviewStatus === 'accepted' ? 'Content Removed' : 'Content Active'
          }
        </Text>
        </View>
      </View>
      
      <View style={styles.reportContent}>
        <Text style={styles.reportReason}>
          <Text style={styles.label}>Reason: </Text>
          {_.capitalize(item.reason)}
        </Text>
        <Text style={styles.reportedBy}>
          <Text style={styles.label}>Reported by: </Text>
          {item.reporterUserName}
        </Text>
        {item.notes && (
          <Text style={styles.reportNotes}>
            <Text style={styles.label}>Notes: </Text>
            {item.notes}
          </Text>
        )}
      </View>

      <View style={styles.viewDetailsContainer}>
        <Text style={styles.viewDetailsText}>Tap to view details →</Text>
      </View>

      {item.reviewStatus === 'pending' && (
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.actionButton, styles.rejectButton]}
            onPress={(e) => {
              e.stopPropagation();
              confirmReviewReport(item, 'reject');
            }}
          >
            <Text style={styles.rejectButtonText}>Reject Report</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.acceptButton]}
            onPress={(e) => {
              e.stopPropagation();
              confirmReviewReport(item, 'accept');
            }}
          >
            <Text style={styles.acceptButtonText}>Accept & Remove</Text>
          </TouchableOpacity>
        </View>
      )}
    </TouchableOpacity>
  );

  const renderFilterButton = (filter: typeof selectedFilter, label: string) => (
    <TouchableOpacity
      style={[
        styles.filterButton,
        selectedFilter === filter && styles.filterButtonActive
      ]}
      onPress={() => setSelectedFilter(filter)}
    >
      <Text style={[
        styles.filterButtonText,
        selectedFilter === filter && styles.filterButtonTextActive
      ]}>
        {label}
      </Text>
    </TouchableOpacity>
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
      <Text style={styles.emptyStateTitle}>No Reports</Text>
      <Text style={styles.emptyStateText}>
        {selectedFilter === 'pending' 
          ? 'No pending reports to review.'
          : 'No reports found for the selected filter.'
        }
      </Text>
    </View>
  );

  if (isCheckingAdmin) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Checking admin access...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!isAdmin) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.accessDeniedContainer}>
          <Text style={styles.accessDeniedTitle}>Access Denied</Text>
          <Text style={styles.accessDeniedText}>
            You don't have admin privileges to access this section.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading reports...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Admin Dashboard</Text>
        <Text style={styles.headerSubtitle}>Content Reports</Text>
      </View>

      {/* Filters */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.filtersContainer}
        contentContainerStyle={styles.filtersContent}
      >
        {renderFilterButton('pending', 'Pending')}
        {renderFilterButton('all', 'All Reports')}
        {renderFilterButton('photo', 'Photos')}
        {renderFilterButton('userMessage', 'Messages')}
      </ScrollView>

      {/* Reports List */}
      <FlatList
        data={reports}
        renderItem={renderReport}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.1}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={reports.length === 0 ? styles.emptyContainer : undefined}
        showsVerticalScrollIndicator={false}
        style={styles.reportsList}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  header: {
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
  headerSubtitle: {
    fontSize: 16,
    color: '#8E8E93',
    marginTop: 4,
  },
  filtersContainer: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
    flexGrow: 0,
    maxHeight: 60,
  },
  filtersContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F2F2F7',
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  filterButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8E8E93',
  },
  filterButtonTextActive: {
    color: '#FFFFFF',
  },
  reportsList: {
    flex: 1,
  },
  reportCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  reportMeta: {
    flex: 1,
  },
  reportType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  reportDate: {
    fontSize: 14,
    color: '#8E8E93',
    marginTop: 2,
  },
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusLabel: {
    fontSize: 14,
    fontWeight: 'thin',
    color: '#8E8E93',
    marginRight: 8,
    textAlign: 'center',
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
  statusSubText: {
    fontSize: 12,
    color: '#8E8E93',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  reportContent: {
    marginBottom: 16,
  },
  label: {
    fontWeight: '600',
    color: '#1C1C1E',
  },
  reportReason: {
    fontSize: 14,
    color: '#1C1C1E',
    lineHeight: 20,
    marginBottom: 8,
  },
  reportedBy: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 8,
  },
  reportNotes: {
    fontSize: 14,
    color: '#8E8E93',
    fontStyle: 'italic',
  },
  viewDetailsContainer: {
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
    paddingTop: 12,
    marginBottom: 16,
  },
  viewDetailsText: {
    fontSize: 14,
    color: '#007AFF',
    textAlign: 'center',
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 8,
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
    fontSize: 14,
    fontWeight: '600',
    color: '#8E8E93',
    textAlign: 'center',
  },
  acceptButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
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
  accessDeniedContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  accessDeniedTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1C1C1E',
    marginBottom: 8,
  },
  accessDeniedText: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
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
    fontSize: 20,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
  },
});

export default AdminScreen;