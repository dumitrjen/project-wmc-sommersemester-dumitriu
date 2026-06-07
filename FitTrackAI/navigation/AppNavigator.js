import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HapticTab } from '../components/haptic-tab';
import { useAuth } from '../services/AuthContext';
import { useLanguage } from '../services/LanguageContext';
import { useTheme } from '../services/ThemeContext';

import AICoachScreen from '../screens/AICoachScreen';
import ExerciseDetailScreen from '../screens/ExerciseDetailScreen';
import HistoryScreen from '../screens/HistoryScreen';
import WorkoutTemplatePickerScreen from '../screens/WorkoutTemplatePickerScreen';
import CreatePlanScreen from '../screens/CreatePlanScreen';
import CreateWorkoutScreen from '../screens/CreateWorkoutScreen';
import HomeScreen from '../screens/HomeScreen';
import LoginScreen from '../screens/LoginScreen';
import PlanDetailScreen from '../screens/PlanDetailScreen';
import PlanListScreen from '../screens/PlanListScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ProgressScreen from '../screens/ProgressScreen';
import RecoveryScreen from '../screens/RecoveryScreen';
import SettingsScreen from '../screens/SettingsScreen';
import SignupScreen from '../screens/SignupScreen';
import StartWorkoutScreen from '../screens/StartWorkoutScreen';
import WorkoutEditScreen from '../screens/WorkoutEditScreen';
import WorkoutLibraryScreen from '../screens/WorkoutLibraryScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const MainTabs = () => {
  const { theme } = useTheme();
  const { t } = useLanguage();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.muted,
        tabBarStyle: {
          backgroundColor: theme.surface,
          borderTopColor: theme.border,
          height: 66,
          paddingBottom: 10,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontWeight: '800',
          fontSize: 11,
        },
        tabBarButton: HapticTab,
        tabBarIcon: ({ color, size }) => {
          const icons = {
            Home: 'home-outline',
            PlanList: 'library-outline',
            AICoach: 'sparkles-outline',
            Progress: 'analytics-outline',
            Profile: 'person-outline',
          };

          return <Ionicons name={icons[route.name] || 'ellipse-outline'} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="PlanList" component={PlanListScreen} options={{ title: t('nav.plans', 'Plans') }} />
      <Tab.Screen name="AICoach" component={AICoachScreen} options={{ title: t('nav.coach', 'Coach') }} />
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: t('nav.home', 'Home') }} />
      <Tab.Screen name="Progress" component={ProgressScreen} options={{ title: t('nav.progress', 'Progress') }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: t('nav.profile', 'Profile') }} />
    </Tab.Navigator>
  );
};

const AppNavigator = () => {
  const { userToken, loading } = useAuth();
  const { theme } = useTheme();
  const { t } = useLanguage();

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          headerStyle: {
            backgroundColor: theme.background,
          },
          headerShadowVisible: false,
          headerTintColor: theme.primary,
          headerTitleStyle: {
            color: theme.text,
            fontWeight: '900',
          },
          contentStyle: {
            backgroundColor: theme.background,
          },
        }}
        initialRouteName={userToken ? 'MainTabs' : 'Login'}
      >
        {userToken ? (
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
            <Stack.Screen name="PlanDetail" component={PlanDetailScreen} options={{ title: t('nav.workoutDetails', 'Plan Details'), headerShown: true }} />
            <Stack.Screen name="WorkoutEdit" component={WorkoutEditScreen} options={{ title: t('nav.editWorkout', 'Edit Workout'), headerShown: true }} />
            <Stack.Screen name="StartWorkout" component={StartWorkoutScreen} options={{ title: t('nav.startWorkout', 'Start Workout'), headerShown: true }} />
            <Stack.Screen name="History" component={HistoryScreen} options={{ title: t('nav.history', 'Workout History'), headerShown: true }} />
            <Stack.Screen name="Recovery" component={RecoveryScreen} options={{ title: t('nav.recovery', 'Recovery'), headerShown: true }} />
            <Stack.Screen name="ExerciseDetail" component={ExerciseDetailScreen} options={{ title: t('nav.exercise', 'Exercise'), headerShown: true }} />
            <Stack.Screen name="WorkoutLibrary" component={WorkoutLibraryScreen} options={{ title: t('nav.workoutLibrary', 'Workout Library'), headerShown: true }} />
            <Stack.Screen name="CreatePlan" component={CreatePlanScreen} options={{ title: t('nav.createPlan', 'Create Plan'), headerShown: true }} />
            <Stack.Screen name="CreateWorkout" component={CreateWorkoutScreen} options={{ title: t('nav.addWorkout', 'Add Workout'), headerShown: true }} />
            <Stack.Screen name="WorkoutTemplatePicker" component={WorkoutTemplatePickerScreen} options={{ title: t('nav.chooseTemplate', 'Choose Template'), headerShown: true }} />
            <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: t('nav.settings', 'Settings'), headerShown: true }} />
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
