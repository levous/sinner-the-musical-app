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
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { adminApi, AdminUser } from '../../services/api/admin';

const UserManagementScreen: React.FC = () => {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMorePages, setHasMorePages] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'active' | 'disabled'>('all');

  const pageSize = 20;

  const loadUsers = useCallback(async (page = 1, append = false) => {
    try {
      const params: any = { page, limit: pageSize };
      
      if (selectedFilter !== 'all') {
        params.status = selectedFilter;
      }
      
      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }
      
      const response = await adminApi.getUsers(params);
      
      if (response.success && response.data) {
        const newUsers = response.data;
        
        if (append) {
          setUsers(prev => [...prev, ...newUsers]);
        } else {
          setUsers(newUsers);
        }
        
        setHasMorePages(response.pagination?.hasNext || false);
        setCurrentPage(page);
      }
    } catch (error) {
      console.error('Error loading users:', error);
      Alert.alert('Error', 'Failed to load users. Please try again.');
    }
  }, [selectedFilter, searchQuery, pageSize]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await loadUsers(1, false);
    setIsRefreshing(false);
  }, [loadUsers]);

  const handleLoadMore = useCallback(async () => {
    if (isLoadingMore || !hasMorePages) return;
    
    setIsLoadingMore(true);
    await loadUsers(currentPage + 1, true);
    setIsLoadingMore(false);
  }, [isLoadingMore, hasMorePages, currentPage, loadUsers]);

  const handleUpdateUserStatus = async (userId: string, status: 'active' | 'disabled') => {
    try {
      const result = await adminApi.updateUserStatus(userId, { 
        status,
        reason: `${status === 'disabled' ? 'Disabled' : 'Enabled'} via mobile admin`
      });
      
      if (result.success) {
        Alert.alert('Success', `User ${status === 'disabled' ? 'disabled' : 'enabled'} successfully`);
        // Update the user in the list
        setUsers(prev => prev.map(user => 
          user.id === userId ? { ...user, status } : user
        ));
      }
    } catch (error) {
      console.error('Error updating user status:', error);
      Alert.alert('Error', `Failed to ${status === 'disabled' ? 'disable' : 'enable'} user. Please try again.`);
    }
  };

  const confirmUpdateUserStatus = (user: AdminUser, status: 'active' | 'disabled') => {
    const action = status === 'disabled' ? 'disable' : 'enable';
    
    Alert.alert(
      `${action.charAt(0).toUpperCase() + action.slice(1)} User`,
      `Are you sure you want to ${action} ${user.displayName}?\n\nEmail: ${user.email}`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: action.charAt(0).toUpperCase() + action.slice(1), 
          style: status === 'disabled' ? 'destructive' : 'default',
          onPress: () => handleUpdateUserStatus(user.id, status)
        }
      ]
    );
  };

  const handleSearch = useCallback(() => {
    setCurrentPage(1);
    setUsers([]);
    loadUsers(1, false);
  }, [loadUsers]);

  useEffect(() => {
    const initializeScreen = async () => {
      setIsLoading(true);
      await loadUsers(1, false);
      setIsLoading(false);
    };

    initializeScreen();
  }, [loadUsers]);

  const renderUser = ({ item }: { item: AdminUser }) => (
    <View style={styles.userCard}>
      <View style={styles.userHeader}>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{item.displayName}</Text>
          <Text style={styles.userEmail}>{item.email}</Text>
          <Text style={styles.userMeta}>
            Role: {item.role} • Joined: {new Date(item.createdAt).toLocaleDateString()}
          </Text>
        </View>
        <View style={[styles.statusBadge, 
          item.status === 'active' ? styles.statusActive :
          item.status === 'disabled' ? styles.statusDisabled : styles.statusDeleted
        ]}>
          <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
        </View>
      </View>

      {item.moderatedAt && (
        <View style={styles.moderationInfo}>
          <Text style={styles.moderationText}>
            Moderated: {new Date(item.moderatedAt).toLocaleDateString()}
          </Text>
          {item.moderationReason && (
            <Text style={styles.moderationReason}>
              Reason: {item.moderationReason}
            </Text>
          )}
        </View>
      )}

      {item.role !== 'admin' && item.status !== 'deleted' && (
        <View style={styles.actionButtons}>
          {item.status === 'active' ? (
            <TouchableOpacity
              style={[styles.actionButton, styles.disableButton]}
              onPress={() => confirmUpdateUserStatus(item, 'disabled')}
            >
              <Text style={styles.disableButtonText}>Disable User</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.actionButton, styles.enableButton]}
              onPress={() => confirmUpdateUserStatus(item, 'active')}
            >
              <Text style={styles.enableButtonText}>Enable User</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {item.role === 'admin' && (
        <View style={styles.adminNotice}>
          <Text style={styles.adminNoticeText}>Admin users cannot be modified</Text>
        </View>
      )}
    </View>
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
      <Text style={styles.emptyStateTitle}>No Users Found</Text>
      <Text style={styles.emptyStateText}>
        {searchQuery 
          ? `No users found matching "${searchQuery}"`
          : 'No users found for the selected filter.'
        }
      </Text>
    </View>
  );

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading users...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>User Management</Text>
        <Text style={styles.headerSubtitle}>Manage user accounts and permissions</Text>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search users by name or email..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
        />
        <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
          <Text style={styles.searchButtonText}>Search</Text>
        </TouchableOpacity>
      </View>

      {/* Filters */}
      <View style={styles.filtersContainer}>
        {renderFilterButton('all', 'All Users')}
        {renderFilterButton('active', 'Active')}
        {renderFilterButton('disabled', 'Disabled')}
      </View>

      {/* Users List */}
      <FlatList
        data={users}
        renderItem={renderUser}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.1}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={users.length === 0 ? styles.emptyContainer : undefined}
        showsVerticalScrollIndicator={false}
        style={styles.usersList}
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
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
    gap: 12,
  },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: '#F2F2F7',
  },
  searchButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    justifyContent: 'center',
  },
  searchButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  filtersContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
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
  usersList: {
    flex: 1,
  },
  userCard: {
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
  userHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  userInfo: {
    flex: 1,
    marginRight: 12,
  },
  userName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 16,
    color: '#007AFF',
    marginBottom: 4,
  },
  userMeta: {
    fontSize: 14,
    color: '#8E8E93',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusActive: {
    backgroundColor: '#34C759',
  },
  statusDisabled: {
    backgroundColor: '#FF3B30',
  },
  statusDeleted: {
    backgroundColor: '#8E8E93',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  moderationInfo: {
    backgroundColor: '#F2F2F7',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  moderationText: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 4,
  },
  moderationReason: {
    fontSize: 14,
    color: '#1C1C1E',
    fontStyle: 'italic',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  disableButton: {
    backgroundColor: '#FF3B30',
  },
  enableButton: {
    backgroundColor: '#34C759',
  },
  disableButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  enableButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  adminNotice: {
    backgroundColor: '#FFF3CD',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FFEAA7',
  },
  adminNoticeText: {
    fontSize: 14,
    color: '#856404',
    textAlign: 'center',
    fontStyle: 'italic',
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

export default UserManagementScreen;