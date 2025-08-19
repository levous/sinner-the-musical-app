import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../store/AuthContext';
import { useAdmin } from '../store/AdminContext';
import { auth_instance } from '../services/firebase/config';

import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import EmailVerificationScreen from '../screens/auth/EmailVerificationScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import ProfileEditScreen from '../screens/profile/ProfileEditScreen';
import CreateProfileScreen from '../screens/profile/CreateProfileScreen';
import PhotoWallScreen from '../screens/photos/PhotoWallScreen';
import PhotoUploadScreen from '../screens/photos/PhotoUploadScreen';
import PhotoDetailScreen from '../screens/photos/PhotoDetailScreen';
import MessageForumScreen from '../screens/messages/MessageForumScreen';
import MessageDetailScreen from '../screens/messages/MessageDetailScreen';
import AdminScreen from '../screens/admin/AdminScreen';
import ContentReportItemDetail from '../screens/admin/ContentReportItemDetail';

import { ActivityIndicator, View, StyleSheet } from 'react-native';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const AuthStack = () => {
  return (
    <Stack.Navigator 
      initialRouteName="Login"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </Stack.Navigator>
  );
};

const PhotosStack = () => {
  return (
    <Stack.Navigator
      initialRouteName="PhotoWall"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="PhotoWall" component={PhotoWallScreen} />
      <Stack.Screen name="PhotoUpload" component={PhotoUploadScreen} />
      <Stack.Screen name="PhotoDetail" component={PhotoDetailScreen} />
    </Stack.Navigator>
  );
};

const UserProfileStack = () => {
  return (
    <Stack.Navigator
      initialRouteName="Profile"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="ProfileEdit" component={ProfileEditScreen} />
      <Stack.Screen name="CreateProfile" component={CreateProfileScreen} />
    </Stack.Navigator>
  );
};

const MessagesStack = () => {
  return (
    <Stack.Navigator
      initialRouteName="MessageForum"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="MessageForum" component={MessageForumScreen} />
      <Stack.Screen 
        name="MessageDetail" 
        component={MessageDetailScreen}
        options={{ headerShown: true, title: 'Message Thread' }}
      />
    </Stack.Navigator>
  );
};

const AdminStack = () => {
  return (
    <Stack.Navigator
      initialRouteName="AdminDashboard"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="AdminDashboard" component={AdminScreen} />
      <Stack.Screen 
        name="ContentReportItemDetail" 
        component={ContentReportItemDetail}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
};

const MainTabs = () => {
  const { isAdmin } = useAdmin();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#007BFF',
        tabBarInactiveTintColor: '#666666',
      }}
    >
      <Tab.Screen 
        name="Photos" 
        component={PhotosStack}
        options={{
          tabBarLabel: 'Photos',
        }}
      />
      <Tab.Screen 
        name="Messages" 
        component={MessagesStack}
        options={{
          tabBarLabel: 'Messages',
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={UserProfileStack}
        options={{
          tabBarLabel: 'Profile',
        }}
      />
      {isAdmin && (
        <Tab.Screen 
          name="Admin" 
          component={AdminStack}
          options={{
            tabBarLabel: 'Admin',
          }}
        />
      )}
    </Tab.Navigator>
  );
};

const AppNavigator: React.FC = () => {
  const { user, loading } = useAuth();
  const firebaseUser = auth_instance.currentUser;

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007BFF" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {user && firebaseUser ? (
        firebaseUser.emailVerified ? (
          <MainTabs />
        ) : (
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="EmailVerification" component={EmailVerificationScreen} />
          </Stack.Navigator>
        )
      ) : (
        <AuthStack />
      )}
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
});

export default AppNavigator;