import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../services/AuthContext';
import { ActivityIndicator, View, StyleSheet } from 'react-native';


import LoginScreen from '../screens/LoginScreen';
import SignupScreen from '../screens/SignupScreen';
import HomeScreen from '../screens/HomeScreen';
import PlanListScreen from '../screens/PlanListScreen';
import PlanDetailScreen from '../screens/PlanDetailScreen';
import WorkoutEditScreen from '../screens/WorkoutEditScreen';
import AICoachScreen from '../screens/AICoachScreen';
import ProfileScreen from '../screens/ProfileScreen';
import SettingsScreen from '../screens/SettingsScreen';


const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName={user ? "Home" : "Login"}>
        {user ? (
          <>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="PlanList" component={PlanListScreen} options={{ title: 'Training Plans', headerShown: true }} />
            <Stack.Screen name="PlanDetail" component={PlanDetailScreen} options={{ title: 'Plan Details', headerShown: true }} />
            <Stack.Screen name="WorkoutEdit" component={WorkoutEditScreen} options={{ title: 'Edit Workout', headerShown: true }} />
            <Stack.Screen name="CreatePlan" component={CreatePlanScreen} options={{ title: 'Create Plan', headerShown: true }} />
            <Stack.Screen name="AICoach" component={AICoachScreen} options={{ title: 'AI Coach', headerShown: true }} />
            <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profile', headerShown: true }} />
            <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings', headerShown: true }} />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Signup" component={SignupScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default AppNavigator;
