import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Image,
} from 'react-native';
import { useAuth } from '../../store/AuthContext';
import { useTheme } from '../../theme/ThemeProvider';
import { getUserProfile } from '../../services/api';
import { User } from '../../types';

interface ProfileScreenProps {
  navigation?: any; // Will be properly typed when stack navigation is implemented
}

const ProfileScreen: React.FC<ProfileScreenProps> = ({ navigation }) => {
  const { user, signOut } = useAuth();
  const theme = useTheme();
  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await getUserProfile();
        setProfile(response.data);
      } catch (err) {
        setError('Failed to fetch profile');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleSignOut = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut();
            } catch (error: any) {
              Alert.alert('Error', error.message);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={[theme.components.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={[theme.components.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: theme.colors.danger }}>{error}</Text>
        <TouchableOpacity 
          style={[
            theme.components.button,
            { 
              backgroundColor: theme.colors.danger,
              marginTop: theme.spacing.xl 
            }
          ]} 
          onPress={handleSignOut}
        >
           <Text style={theme.components.buttonText}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={theme.components.container}>
      <View style={theme.components.header}>
        <Text style={theme.components.title}>Profile</Text>
        <TouchableOpacity 
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.2)',
            paddingHorizontal: 16,
            paddingVertical: 8,
            borderRadius: theme.borderRadius.xl,
            position: 'absolute',
            top: 60,
            right: theme.spacing.lg,
          }}
          onPress={() => navigation?.navigate?.('ProfileEdit', { profile })}
        >
          <Text style={[theme.typography.bodyMedium, { color: theme.colors.white, fontWeight: '600' }]}>Edit</Text>
        </TouchableOpacity>
      </View>

      <View style={theme.components.content}>
        {/* Profile Photo */}
        <View style={{ alignItems: 'center', marginBottom: theme.spacing.xxl }}>
          {profile?.profilePhotoURL ? (
            <Image 
              source={{ uri: profile.profilePhotoURL }} 
              style={{
                width: 100,
                height: 100,
                borderRadius: theme.borderRadius.full,
                borderWidth: 3,
                borderColor: theme.colors.primary,
              }} 
            />
          ) : (
            <View style={{
              width: 100,
              height: 100,
              borderRadius: theme.borderRadius.full,
              backgroundColor: theme.colors.gray300,
              justifyContent: 'center',
              alignItems: 'center',
              borderWidth: 2,
              borderColor: theme.colors.border,
            }}>
              <Text style={[theme.typography.caption, { textAlign: 'center' }]}>No Photo</Text>
            </View>
          )}
        </View>
        
        <View style={theme.components.card}>
          <Text style={theme.components.label}>Display Name</Text>
          <Text style={theme.components.value}>{profile?.displayName || 'Not set'}</Text>
        </View>

        <View style={theme.components.card}>
          <Text style={theme.components.label}>Email</Text>
          <Text style={theme.components.value}>{profile?.email}</Text>
        </View>

        <View style={theme.components.card}>
          <Text style={theme.components.label}>Role</Text>
          <Text style={theme.components.value}>{profile?.role || 'unknown'}</Text>
        </View>

        <View style={theme.components.card}>
          <Text style={theme.components.label}>Status</Text>
          <Text style={theme.components.value}>{profile?.status || 'active'}</Text>
        </View>

        <TouchableOpacity 
          style={[
            theme.components.button,
            { 
              backgroundColor: theme.colors.danger,
              marginTop: theme.spacing.xl 
            }
          ]} 
          onPress={handleSignOut}
        >
          <Text style={theme.components.buttonText}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};


export default ProfileScreen;