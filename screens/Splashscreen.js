import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const Splashscreen = () => {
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
