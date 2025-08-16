import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Switch,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useAuth } from '../../store/AuthContext';
import { useTheme } from '../../theme/ThemeProvider';
import { updateUserProfile } from '../../services/firebase/auth';

const CreateProfileScreen: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const theme = useTheme();
  const [formData, setFormData] = useState({
    displayName: user?.displayName || '',
    isProfilePublic: true,
    allowPhotoDownload: true,
  });
  const [loading, setLoading] = useState(false);

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSaveProfile = async () => {
    if (!formData.displayName.trim()) {
      Alert.alert('Error', 'Please enter a display name');
      return;
    }

    if (!user?.uid) {
      Alert.alert('Error', 'User not found');
      return;
    }

    try {
      setLoading(true);
      await updateUserProfile(user.uid, {
        displayName: formData.displayName.trim(),
        isProfilePublic: formData.isProfilePublic,
        allowPhotoDownload: formData.allowPhotoDownload,
      });
      
      await refreshUser();
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={theme.components.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View style={theme.components.header}>
          <Text style={[theme.components.title, { marginBottom: theme.spacing.sm }]}>
            Complete Your Profile
          </Text>
          <Text style={[theme.typography.body, { color: theme.colors.primaryLight, textAlign: 'center' }]}>
            Set up your profile preferences to get started
          </Text>
        </View>

        <View style={theme.components.content}>
          <View style={{ marginBottom: theme.spacing.xl }}>
            <Text style={[theme.typography.body, { fontWeight: '600', marginBottom: theme.spacing.sm }]}>
              Display Name
            </Text>
            <TextInput
              style={theme.components.input}
              placeholder="Enter your display name"
              value={formData.displayName}
              onChangeText={(value) => handleInputChange('displayName', value)}
              autoCapitalize="words"
              autoCorrect={false}
              placeholderTextColor={theme.colors.placeholder}
            />
          </View>

          <View style={theme.components.card}>
            <View style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}>
              <View style={{ flex: 1, marginRight: theme.spacing.lg }}>
                <Text style={[theme.typography.body, { fontWeight: '600', marginBottom: theme.spacing.xs }]}>
                  Public Profile
                </Text>
                <Text style={theme.typography.bodyMedium}>
                  Allow other users to view your profile
                </Text>
              </View>
              <Switch
                value={formData.isProfilePublic}
                onValueChange={(value) => handleInputChange('isProfilePublic', value)}
                trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
                thumbColor={theme.colors.white}
              />
            </View>
          </View>

          <View style={theme.components.card}>
            <View style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}>
              <View style={{ flex: 1, marginRight: theme.spacing.lg }}>
                <Text style={[theme.typography.body, { fontWeight: '600', marginBottom: theme.spacing.xs }]}>
                  Allow Photo Downloads
                </Text>
                <Text style={theme.typography.bodyMedium}>
                  Let other users download your photos
                </Text>
              </View>
              <Switch
                value={formData.allowPhotoDownload}
                onValueChange={(value) => handleInputChange('allowPhotoDownload', value)}
                trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
                thumbColor={theme.colors.white}
              />
            </View>
          </View>

          <TouchableOpacity
            style={[
              theme.components.button,
              loading && theme.components.buttonDisabled,
              { marginTop: theme.spacing.xl }
            ]}
            onPress={handleSaveProfile}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={theme.colors.white} />
            ) : (
              <Text style={theme.components.buttonText}>Save Profile</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};


export default CreateProfileScreen;