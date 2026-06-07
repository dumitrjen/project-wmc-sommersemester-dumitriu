import React, { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useAuth } from '../services/AuthContext';
import * as apiService from '../services/apiService';
import { COACH_PREFS_KEY } from './SettingsScreen';
import { useLanguage } from '../services/LanguageContext';
import { useTheme } from '../services/ThemeContext';
import {
  flattenWorkouts,
  getAchievements,
  getAthleteLevel,
  getMuscleCoverage,
  getSessionAchievements,
  getSessionCoverage,
  getSessionLevel,
  getRecoveryReadiness,
} from '../services/trainingAnalytics';
import BodyHeatMap from '../components/BodyHeatMap';

const defaultPrefs = {
  equipment: ['Bodyweight', 'Dumbbells'],
  routineDays: 3,
  level: 'Intermediate',
  weeklyTarget: 4,
  unit: 'kg',
};

const ProfileScreen = () => {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const styles = createStyles(theme);
  const navigation = useNavigation();
  const { userData } = useAuth();
  const [plans, setPlans] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [prefs, setPrefs] = useState(defaultPrefs);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    try {
      const [planData, sessionData, storedPrefs] = await Promise.all([
        apiService.getTrainingPlans(),
        apiService.getWorkoutSessions({ limit: 100 }),
        AsyncStorage.getItem(COACH_PREFS_KEY),
      ]);

      setPlans(planData || []);
      setSessions(sessionData || []);
      if (storedPrefs) {
        setPrefs({ ...defaultPrefs, ...JSON.parse(storedPrefs) });
      }
    } catch (error) {
      console.warn('Failed to load profile context:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [loadProfile])
  );

  const stats = useMemo(() => {
    const workouts = flattenWorkouts(plans);
    const completedMinutes = sessions.reduce((sum, session) => sum + (Number(session.durationMinutes) || 0), 0);
    const plannedMinutes = workouts.reduce((sum, workout) => sum + (Number(workout.durationMinutes) || 0), 0);
    const coverage = sessions.length ? getSessionCoverage(sessions) : getMuscleCoverage(workouts);
    const level = sessions.length ? getSessionLevel(sessions) : getAthleteLevel(workouts);
    const recovery = getRecoveryReadiness(coverage);
    const achievements = sessions.length ? getSessionAchievements(sessions, coverage) : getAchievements(workouts, coverage);

    return {
      plans: plans.length,
      workouts: sessions.length || workouts.length,
      minutes: completedMinutes || plannedMinutes,
      targetProgress: prefs.weeklyTarget ? Math.min(100, Math.round(((sessions.length || workouts.length) / prefs.weeklyTarget) * 100)) : 0,
      coverage,
      recovery,
      level,
      achievements,
    };
  }, [plans, sessions, prefs.weeklyTarget]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{(userData?.username || 'U').slice(0, 1).toUpperCase()}</Text>
        </View>
        <Text style={styles.name}>{userData?.username || 'User'}</Text>
        <Text style={styles.email}>{userData?.email || t('profile.noEmail', 'No email loaded')}</Text>
        <View style={styles.levelPill}>
          <Text style={styles.levelPillText}>{t('profile.level', 'Level')} {stats.level.level}</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <Stat label={t('profile.plans', 'Plans')} value={stats.plans} styles={styles} />
        <Stat label={t('profile.workouts', 'Workouts')} value={stats.workouts} styles={styles} />
        <Stat label={t('profile.minutes', 'Minutes')} value={stats.minutes} styles={styles} />
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t('profile.athleteLevel', 'Athlete level')}</Text>
          <Text style={styles.levelText}>{stats.level.xp} XP</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${stats.level.progress}%` }]} />
        </View>
        <Text style={styles.mutedText}>{stats.level.progress}% to {t('profile.level', 'Level')} {stats.level.level + 1}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('profile.bodyCoverage', 'Body coverage')}</Text>
        <BodyHeatMap coverage={stats.coverage} theme={theme} />
        <View style={styles.recoveryBlock}>
          <Text style={styles.recoveryTitle}>{t('profile.trainAgain', 'When to train again')}</Text>
          {stats.recovery.slice(0, 5).map((group) => (
            <View key={group.key} style={styles.recoveryRow}>
              <Text style={styles.recoveryLabel}>{group.label}</Text>
              <Text style={styles.recoveryValue}>{group.status}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('profile.achievements', 'Achievements')}</Text>
        <View style={styles.achievementGrid}>
          {stats.achievements.map((achievement) => (
            <View key={achievement.title} style={[styles.achievementCard, achievement.unlocked && styles.achievementUnlocked]}>
              <Text style={[styles.achievementTitle, achievement.unlocked && styles.achievementTitleUnlocked]}>{achievement.title}</Text>
              <Text style={[styles.achievementText, achievement.unlocked && styles.achievementTextUnlocked]}>{achievement.description}</Text>
              <View style={[styles.achievementTrack, achievement.unlocked && styles.achievementTrackUnlocked]}>
                <View style={[styles.achievementFill, achievement.unlocked && styles.achievementFillUnlocked, { width: `${achievement.progress}%` }]} />
              </View>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('profile.weeklyTarget', 'Weekly target')}</Text>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${stats.targetProgress}%` }]} />
        </View>
        <Text style={styles.mutedText}>{t('profile.weeklyProgress', '{current} of {target} workouts planned', { current: stats.workouts, target: prefs.weeklyTarget })}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('profile.coachPreferences', 'Coach preferences')}</Text>
        <Text style={styles.mutedText}>{t('profile.level', 'Level')}: {prefs.level}</Text>
        <Text style={styles.mutedText}>{t('profile.routine', 'Routine')}: {prefs.routineDays} days</Text>
        <Text style={styles.mutedText}>{t('profile.units', 'Units')}: {prefs.unit}</Text>
        <Text style={styles.mutedText}>{t('profile.equipment', 'Equipment')}: {prefs.equipment.join(', ')}</Text>
      </View>

      <TouchableOpacity style={styles.primaryButton} onPress={() => navigation.navigate('Settings')}>
        <Text style={styles.primaryButtonText}>{t('profile.editPreferences', 'Edit Preferences')}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const Stat = ({ label, value, styles }) => (
  <View style={styles.statCard}>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const createStyles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  content: { padding: 20, paddingBottom: 36 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background },
  hero: {
    backgroundColor: theme.hero,
    borderRadius: 22,
    padding: 22,
    alignItems: 'center',
    marginBottom: 16,
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: theme.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: theme.primaryText, fontSize: 32, fontWeight: '900' },
  name: { color: theme.heroText, fontSize: 28, fontWeight: '900', marginTop: 12 },
  email: { color: theme.muted, marginTop: 4, fontWeight: '700' },
  levelPill: { backgroundColor: theme.primary, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7, marginTop: 12 },
  levelPillText: { color: theme.primaryText, fontWeight: '900' },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  statCard: {
    flex: 1,
    backgroundColor: theme.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: theme.border,
  },
  statValue: { color: theme.text, fontSize: 22, fontWeight: '900' },
  statLabel: { color: theme.muted, marginTop: 3, fontWeight: '800' },
  section: {
    backgroundColor: theme.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.border,
    marginBottom: 14,
  },
  sectionTitle: { color: theme.text, fontSize: 17, fontWeight: '900', marginBottom: 10 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  levelText: { color: theme.primary, fontWeight: '900' },
  mutedText: { color: theme.muted, lineHeight: 22, fontWeight: '700' },
  progressTrack: {
    height: 10,
    borderRadius: 999,
    backgroundColor: theme.surfaceAlt,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressFill: { height: 10, borderRadius: 999, backgroundColor: theme.primary },
  achievementGrid: { gap: 10 },
  achievementCard: {
    backgroundColor: theme.surfaceAlt,
    borderRadius: 14,
    padding: 13,
    borderWidth: 1,
    borderColor: theme.border,
  },
  achievementUnlocked: { backgroundColor: theme.primary },
  achievementTitle: { color: theme.text, fontWeight: '900' },
  achievementTitleUnlocked: { color: theme.primaryText },
  achievementText: { color: theme.muted, marginTop: 5, fontWeight: '700' },
  achievementTextUnlocked: { color: theme.primaryText },
  achievementTrack: { height: 7, borderRadius: 999, backgroundColor: theme.surface, overflow: 'hidden', marginTop: 10 },
  achievementTrackUnlocked: { backgroundColor: theme.primaryText },
  achievementFill: { height: 7, borderRadius: 999, backgroundColor: theme.primary },
  achievementFillUnlocked: { backgroundColor: theme.hero },
  primaryButton: { backgroundColor: theme.hero, borderRadius: 16, paddingVertical: 16, alignItems: 'center' },
  primaryButtonText: { color: theme.heroText, fontWeight: '900' },
  recoveryBlock: {
    marginTop: 14,
    backgroundColor: theme.surfaceAlt,
    borderRadius: 14,
    padding: 14,
  },
  recoveryTitle: {
    color: theme.text,
    fontWeight: '900',
    marginBottom: 8,
  },
  recoveryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: theme.border,
  },
  recoveryLabel: {
    color: theme.text,
    fontWeight: '800',
  },
  recoveryValue: {
    color: theme.primary,
    fontWeight: '900',
  },
});

export default ProfileScreen;
