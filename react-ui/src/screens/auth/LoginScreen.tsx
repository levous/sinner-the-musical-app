import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useAuth } from '../../store/AuthContext';
import { useTheme } from '../../theme/ThemeProvider';
import { LoginScreenNavigationProp } from '../../types/navigation';

interface LoginScreenProps {
  navigation: LoginScreenNavigationProp;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();
  const theme = useTheme();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    try {
      setLoading(true);
      await signIn(email, password);
    } catch (error: any) {
      Alert.alert('Login Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const navigateToRegister = () => {
    navigation.navigate('Register');
  };

  const navigateToForgotPassword = () => {
    navigation.navigate('ForgotPassword');
  };

  return (
    <KeyboardAvoidingView
      style={theme.components.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={theme.components.content}>
        <Text style={[theme.typography.h1, { textAlign: 'center', marginBottom: theme.spacing.sm }]}>
          Sinner The Musical
        </Text>
        <Text style={[theme.components.subtitle]}>Welcome Back</Text>

        <View style={{ marginBottom: theme.spacing.xl }}>
          <TextInput
            style={theme.components.input}
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            placeholderTextColor={theme.colors.placeholder}
          />

          <TextInput
            style={theme.components.input}
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            placeholderTextColor={theme.colors.placeholder}
          />
        </View>

        <TouchableOpacity
          style={[theme.components.button, loading && theme.components.buttonDisabled]}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={theme.colors.white} />
          ) : (
            <Text style={theme.components.buttonText}>Sign In</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={theme.components.linkButton} onPress={navigateToForgotPassword}>
          <Text style={theme.components.linkText}>Forgot Password?</Text>
        </TouchableOpacity>

        <View style={{ flexDirection: 'row', justifyContent: 'center' }}>
          <Text style={[theme.typography.body, { color: theme.colors.placeholder }]}>
            Don't have an account?{' '}
          </Text>
          <TouchableOpacity onPress={navigateToRegister}>
            <Text style={[theme.components.linkText, { fontWeight: '600' }]}>Sign Up</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};


export default LoginScreen;