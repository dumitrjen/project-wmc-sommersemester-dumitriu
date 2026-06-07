import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../services/AuthContext';

const Splashscreen = () => {
  const navigation = useNavigation();
  const { userToken, loading } = useAuth();

  useEffect(() => {
    // If AuthContext is still loading, wait. Otherwise, navigate accordingly
    if (!loading) {
      const timer = setTimeout(() => {
        if (userToken) {
          navigation.replace('Home');
        } else {
          navigation.replace('Login');
        }
      }, 1200); // short splash delay

      return () => clearTimeout(timer);
    }
  }, [loading, userToken]);

  return (
    <View style={styles.container}>
      <Text style={styles.appName}>FitTrack AI</Text>
      <Text style={styles.tagline}>Your ultimate fitness companion</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#007bff', // A pleasant blue background
  },
  appName: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#fff',
  },
  tagline: {
    fontSize: 18,
    color: '#fff',
    marginTop: 10,
  },
});

export default Splashscreen;
