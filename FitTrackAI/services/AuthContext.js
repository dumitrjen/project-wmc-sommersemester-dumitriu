// FitTrackAI/services/AuthContext.js
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import * as apiService from './apiService';

const AuthContext = createContext(null);

const decodeBase64Url = (value) => {
  try {
    let base64 = value.replace(/-/g, '+').replace(/_/g, '/');

    while (base64.length % 4 !== 0) {
      base64 += '=';
    }

    if (typeof global.atob === 'function') {
      return global.atob(base64);
    }

    throw new Error('atob is not available');
  } catch (error) {
    console.warn('Failed to decode base64url payload:', error);
    return null;
  }
};

const decodeJwtPayload = (token) => {
  try {
    if (!token || typeof token !== 'string') return null;

    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const decoded = decodeBase64Url(parts[1]);
    if (!decoded) return null;

    return JSON.parse(decoded);
  } catch (error) {
    console.warn('Failed to decode JWT payload:', error);
    return null;
  }
};

const normalizeUserFromResponse = (data) => {
  if (!data) return null;

  if (data.user) {
    return {
      userId: data.user.id ?? data.user.userId ?? null,
      username: data.user.username ?? null,
      email: data.user.email ?? null,
      role: data.user.role ?? 'USER',
    };
  }

  return {
    userId: data.userId ?? null,
    username: data.username ?? null,
    email: data.email ?? null,
    role: data.role ?? 'USER',
  };
};

const normalizeUserFromToken = (token) => {
  const payload = decodeJwtPayload(token);
  if (!payload) return null;

  return {
    userId: payload.userId ?? payload.id ?? payload.sub ?? null,
    username: payload.username ?? null,
    email: payload.email ?? null,
    role: payload.role ?? 'USER',
  };
};

export const AuthProvider = ({ children }) => {
  const [userToken, setUserToken] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  const applyAuthData = async (data) => {
    const token = data?.token;
    if (!token) {
      throw new Error('No token returned from server.');
    }

    await apiService.storeToken(token);
    setUserToken(token);

    const normalizedUser =
      normalizeUserFromResponse(data) || normalizeUserFromToken(token);

    setUserData(normalizedUser);
  };

  const clearAuthData = async () => {
    await apiService.removeToken();
    setUserToken(null);
    setUserData(null);
  };

  const restoreSession = async () => {
    try {
      setLoading(true);

      const storedToken = await apiService.getToken();
      if (!storedToken) {
        setUserToken(null);
        setUserData(null);
        return;
      }

      setUserToken(storedToken);
      setUserData(normalizeUserFromToken(storedToken));
    } catch (error) {
      console.error('Failed to restore auth session:', error);
      await clearAuthData();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    restoreSession();

    const handleAuthError = async () => {
      console.warn('AuthContext: auth error received, clearing session');
      await clearAuthData();
    };

    apiService.setOnAuthError(handleAuthError);

    return () => {
      apiService.setOnAuthError(null);
    };
  }, []);

  const signIn = async (email, password) => {
    try {
      setLoading(true);
      const data = await apiService.login(email, password);
      await applyAuthData(data);
      return data;
    } finally {
      setLoading(false);
    }
  };

  const signInWithGoogle = async (idToken) => {
    try {
      setLoading(true);
      const data = await apiService.oauthGoogle(idToken);
      await applyAuthData(data);
      return data;
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (username, email, password) => {
    try {
      setLoading(true);
      return await apiService.signup(username, email, password);
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      setLoading(true);
      await clearAuthData();
    } finally {
      setLoading(false);
    }
  };

  const value = useMemo(
    () => ({
      userToken,
      userData,
      loading,
      isAuthenticated: !!userToken,
      signIn,
      signInWithGoogle,
      signUp,
      signOut,
      restoreSession,
    }),
    [userToken, userData, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
};