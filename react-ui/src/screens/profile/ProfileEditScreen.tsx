import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Switch,
} from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { updateUserProfile } from '../../services/api';

interface ProfileEditScreenProps {
  route?: any;
  navigation?: any;
}

const ProfileEditScreen: React.FC<ProfileEditScreenProps> = ({ route, navigation }) => {
  const { profile } = route.params;
  const theme = useTheme();
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [isProfilePublic, setIsProfilePublic] = useState(profile.isProfilePublic);
  const [allowPhotoDownload, setAllowPhotoDownload] = useState(profile.allowPhotoDownload);
  const [loading, setLoading] = useState(false);

  const handleSaveChanges = async () => {
    setLoading(true);
    try {
      await updateUserProfile({
        displayName,
        isProfilePublic,
        allowPhotoDownload,
      });
      Alert.alert('Success', 'Profile updated successfully');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={theme.components.container}>
      <View style={theme.components.header}>
        <Text style={theme.components.title}>Edit Profile</Text>
      </View>

      <View style={theme.components.content}>
        <View style={theme.components.card}>
          <Text style={theme.components.label}>Display Name</Text>
          <TextInput
            style={theme.components.input}
            value={displayName}
            onChangeText={setDisplayName}
          />
        </View>

        <View style={theme.components.card}>
          <Text style={theme.components.label}>Public Profile</Text>
          <Switch
            value={isProfilePublic}
            onValueChange={setIsProfilePublic}
          />
        </View>

        <View style={theme.components.card}>
          <Text style={theme.components.label}>Allow Photo Download</Text>
          <Switch
            value={allowPhotoDownload}
            onValueChange={setAllowPhotoDownload}
          />
        </View>

        <TouchableOpacity
          style={theme.components.button}
          onPress={handleSaveChanges}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={theme.colors.white} />
          ) : (
            <Text style={theme.components.buttonText}>Save Changes</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default ProfileEditScreen;
