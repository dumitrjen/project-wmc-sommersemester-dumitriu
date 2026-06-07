// FitTrackAI/services/apiService.js
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const TOKEN_KEY = 'userToken';

// Für Entwicklung:
// - Android Emulator: 10.0.2.2
// - iOS Simulator: localhost
// - echtes Handy: LAN-IP deines PCs eintragen
const DEV_API_HOST =
  Platform.OS === 'android'
    ? '10.0.2.2:3000'
    : 'localhost:3000';

const API_BASE_URL = `http://${DEV_API_HOST}/api`;

let onAuthErrorCallback = null;

export const setOnAuthError = (callback) => {
  onAuthErrorCallback = callback;
};

export const getApiBaseUrl = () => API_BASE_URL;

export const getToken = async () => {
  return AsyncStorage.getItem(TOKEN_KEY);
};

export const storeToken = async (token) => {
  await AsyncStorage.setItem(TOKEN_KEY, token);
};

export const removeToken = async () => {
  await AsyncStorage.removeItem(TOKEN_KEY);
};

export const checkAuthToken = async () => {
  return AsyncStorage.getItem(TOKEN_KEY);
};

const buildHeaders = async (isAuthRequest = false) => {
  const headers = {
    'Content-Type': 'application/json',
  };

  if (!isAuthRequest) {
    const token = await getToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  return headers;
};

const parseResponse = async (response, endpoint) => {
  const contentType = response.headers.get('content-type') || '';

  if (contentType.includes('application/json')) {
    return await response.json();
  }

  const text = await response.text();
  console.error(`Unexpected non-JSON response from ${endpoint}:`, text.slice(0, 300));

  throw new Error(`Server returned invalid response (${response.status})`);
};

const handleAuthFailure = async () => {
  try {
    await removeToken();
  } catch (error) {
    console.warn('Failed to remove token after auth failure:', error);
  }

  if (onAuthErrorCallback) {
    try {
      onAuthErrorCallback();
    } catch (error) {
      console.warn('onAuthError callback failed:', error);
    }
  }
};

const apiCall = async (endpoint, method = 'GET', body = null, isAuthRequest = false) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const headers = await buildHeaders(isAuthRequest);

  const config = {
    method,
    headers,
  };

  if (body !== null) {
    config.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(url, config);
    const data = await parseResponse(response, endpoint);

    if (!response.ok) {
      const message = data?.message || `Request failed with status ${response.status}`;
      const error = new Error(message);
      error.statusCode = response.status;
      error.detail = data?.detail;

      console.error(`API error on ${endpoint}:`, {
        status: response.status,
        message,
        detail: data?.detail,
      });

      if (
        response.status === 401 ||
        response.status === 403 ||
        /token|unauthorized|expired|invalid/i.test(message)
      ) {
        await handleAuthFailure();
        const authError = new Error('AuthError: Token invalid or expired');
        authError.name = 'AuthError';
        throw authError;
      }

      throw error;
    }

    return data;
  } catch (error) {
    if (error.name === 'AuthError') {
      throw error;
    }

    console.error(`Network/API call failed for ${endpoint}:`, error);

    if (
      error.message === 'Network request failed' ||
      /Network request failed/i.test(error.message)
    ) {
      throw new Error(
        `Cannot reach backend at ${API_BASE_URL}. Check server, emulator/device URL, and Wi-Fi/network setup.`
      );
    }

    throw error;
  }
};

// --------------------
// Auth endpoints
// --------------------

export const signup = async (username, email, password) => {
  return apiCall('/auth/signup', 'POST', { username, email, password }, true);
};

export const login = async (email, password) => {
  return apiCall('/auth/login', 'POST', { email, password }, true);
};

export const oauthGoogle = async (idToken) => {
  return apiCall('/auth/oauth/google', 'POST', { idToken }, true);
};

// --------------------
// Training plan endpoints
// --------------------

export const getTrainingPlans = async () => {
  return apiCall('/training-plans');
};

export const getTrainingPlanById = async (id) => {
  return apiCall(`/training-plans/${id}`);
};

export const createTrainingPlan = async (planData) => {
  return apiCall('/training-plans', 'POST', planData);
};

export const updateTrainingPlan = async (id, planData) => {
  return apiCall(`/training-plans/${id}`, 'PUT', planData);
};

export const deleteTrainingPlan = async (id) => {
  return apiCall(`/training-plans/${id}`, 'DELETE');
};

export const getExerciseLibrary = async (filters = {}) => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value) {
      params.append(key, value);
    }
  });

  const query = params.toString();
  return apiCall(`/exercise-library${query ? `?${query}` : ''}`);
};

export const getExercisePerformance = async (name) => {
  const params = new URLSearchParams();
  if (name) params.append('name', name);
  return apiCall(`/exercises/performance?${params.toString()}`);
};

// --------------------
// Workout endpoints
// --------------------

export const createWorkout = async (planId, workoutData) => {
  return apiCall(`/training-plans/${planId}/workouts`, 'POST', workoutData);
};

export const createGeneratedWorkout = async (workoutData) => {
  return apiCall('/workouts', 'POST', workoutData);
};

export const updateWorkout = async (workoutId, workoutData) => {
  return apiCall(`/workouts/${workoutId}`, 'PUT', workoutData);
};

export const deleteWorkout = async (workoutId) => {
  return apiCall(`/workouts/${workoutId}`, 'DELETE');
};

// --------------------
// Completed workout session endpoints
// --------------------

export const getWorkoutSessions = async (filters = {}) => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value) {
      params.append(key, value);
    }
  });

  const query = params.toString();
  return apiCall(`/workout-sessions${query ? `?${query}` : ''}`);
};

export const createWorkoutSession = async (sessionData) => {
  return apiCall('/workout-sessions', 'POST', sessionData);
};

export const getProgressSummary = async () => {
  return apiCall('/progress-summary');
};
