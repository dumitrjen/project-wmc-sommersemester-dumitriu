import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { signupSchema } from '../validators/auth';
import { useAuth } from '../services/AuthContext';
import { useTheme } from '../services/ThemeContext';

const SignupScreen = () => {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const navigation = useNavigation();
  const { signUp } = useAuth();
  const { control, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data) => {
    try {
      await signUp(data.username, data.email, data.password);
      Alert.alert('Success', 'Account created successfully. Please log in.');
      navigation.navigate('Login');
    } catch (error) {
      Alert.alert('Signup Failed', error.message || 'Something went wrong during signup.');
    }
  };

  const renderField = (name, placeholder, options = {}) => (
    <>
      <Controller
        control={control}
        name={name}
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={styles.input}
            placeholder={placeholder}
            placeholderTextColor={theme.muted}
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
            autoCapitalize="none"
            {...options}
          />
        )}
      />
      {errors[name] && <Text style={styles.errorText}>{errors[name].message}</Text>}
    </>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>Join FitTrack AI</Text>
        <Text style={styles.title}>Set up your training workspace.</Text>
        <Text style={styles.subtitle}>Create plans, save workouts, and tune the coach to your actual gym.</Text>
      </View>

      <View style={styles.formCard}>
        {renderField('username', 'Username')}
        {renderField('email', 'Email', { keyboardType: 'email-address' })}
        {renderField('password', 'Password', { secureTextEntry: true })}
        {renderField('confirmPassword', 'Confirm Password', { secureTextEntry: true })}

        <TouchableOpacity style={styles.primaryButton} onPress={handleSubmit(onSubmit)}>
          <Text style={styles.primaryButtonText}>Create Account</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={styles.linkText}>Already have an account?</Text>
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
  title: { color: theme.heroText, fontSize: 33, fontWeight: '900', marginTop: 8 },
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
  linkText: { marginTop: 18, color: theme.primary, fontSize: 16, textAlign: 'center', fontWeight: '900' },
});

export default SignupScreen;
