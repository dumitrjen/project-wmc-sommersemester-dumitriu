import React, { useEffect } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { makeRedirectUri } from 'expo-auth-session';
import Constants from 'expo-constants';
import { useNavigation } from '@react-navigation/native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from '../validators/auth';
import { useAuth } from '../services/AuthContext';
import { useTheme } from '../services/ThemeContext';

WebBrowser.maybeCompleteAuthSession();

const LoginScreen = () => {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const navigation = useNavigation();
  const { signIn, signInWithGoogle } = useAuth();

  const { control, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const expoClientId = Constants?.expoConfig?.extra?.EXPO_GOOGLE_CLIENT_ID;
  const iosClientId = Constants?.expoConfig?.extra?.IOS_GOOGLE_CLIENT_ID;
  const androidClientId = Constants?.expoConfig?.extra?.ANDROID_GOOGLE_CLIENT_ID;
  const webClientId = Constants?.expoConfig?.extra?.WEB_GOOGLE_CLIENT_ID;
  const redirectUri = makeRedirectUri({ scheme: 'fittrackai' });

  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    expoClientId,
    iosClientId,
    androidClientId,
    webClientId,
    scopes: ['openid', 'profile', 'email'],
    redirectUri,
  });

  useEffect(() => {
    const handleResponse = async () => {
      if (response?.type !== 'success') return;
      const idToken = response.params?.id_token;

      if (!idToken) {
        Alert.alert('Google sign-in error', 'No id_token received.');
        return;
      }

      try {
        await signInWithGoogle(idToken);
      } catch (err) {
        Alert.alert('Google sign-in failed', err.message || 'Backend login failed.');
      }
    };

    handleResponse();
  }, [response, signInWithGoogle]);

  const onSubmit = async (data) => {
    try {
      await signIn(data.email, data.password);
    } catch (error) {
      Alert.alert('Login Failed', error.message || 'Invalid credentials.');
    }
  };

  const onPressGoogle = async () => {
    if (!request) {
      Alert.alert('Google Sign-in unavailable', 'Auth request not ready.');
      return;
    }
    await promptAsync();
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>FitTrack AI</Text>
        <Text style={styles.title}>Train with a plan that adapts.</Text>
        <Text style={styles.subtitle}>Sign in to manage routines, equipment-aware coaching, and your workout library.</Text>
      </View>

      <View style={styles.formCard}>
        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput style={styles.input} placeholder="Email" placeholderTextColor={theme.muted} onBlur={onBlur} onChangeText={onChange} value={value} keyboardType="email-address" autoCapitalize="none" />
          )}
        />
        {errors.email && <Text style={styles.errorText}>{errors.email.message}</Text>}

        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput style={styles.input} placeholder="Password" placeholderTextColor={theme.muted} onBlur={onBlur} onChangeText={onChange} value={value} secureTextEntry />
          )}
        />
        {errors.password && <Text style={styles.errorText}>{errors.password.message}</Text>}

        <TouchableOpacity style={styles.primaryButton} onPress={handleSubmit(onSubmit)}>
          <Text style={styles.primaryButtonText}>Login</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.googleButton} onPress={onPressGoogle} disabled={!request}>
          <Text style={styles.googleButtonText}>Sign in with Google</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
          <Text style={styles.linkText}>Create an account</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const createStyles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  content: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  hero: { backgroundColor: theme.hero, borderRadius: 24, padding: 22, marginBottom: 16 },
  eyebrow: { color: theme.primary, fontSize: 13, fontWeight: '900', textTransform: 'uppercase' },
  title: { color: theme.heroText, fontSize: 34, fontWeight: '900', marginTop: 8 },
  subtitle: { color: theme.muted, lineHeight: 21, marginTop: 10, fontWeight: '700' },
  formCard: { backgroundColor: theme.surface, borderRadius: 20, padding: 18, borderWidth: 1, borderColor: theme.border },
  input: {
    width: '100%',
    padding: 15,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 14,
    marginBottom: 10,
    backgroundColor: theme.input,
    color: theme.text,
    fontSize: 16,
  },
  errorText: { color: theme.danger, marginBottom: 10, fontWeight: '700' },
  primaryButton: { backgroundColor: theme.hero, paddingVertical: 15, borderRadius: 16, alignItems: 'center', marginTop: 4 },
  primaryButtonText: { color: theme.heroText, fontSize: 16, fontWeight: '900' },
  googleButton: { backgroundColor: theme.primarySoft, paddingVertical: 15, borderRadius: 16, alignItems: 'center', marginTop: 10 },
  googleButtonText: { color: theme.primary, fontSize: 16, fontWeight: '900' },
  linkText: { marginTop: 18, color: theme.primary, fontSize: 16, textAlign: 'center', fontWeight: '900' },
});

export default LoginScreen;
