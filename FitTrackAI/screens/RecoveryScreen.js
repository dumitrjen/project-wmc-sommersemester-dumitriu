import React, { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import * as apiService from '../services/apiService';
import { useLanguage } from '../services/LanguageContext';
import { useTheme } from '../services/ThemeContext';
import {
  flattenWorkouts,
  getRecoveryReadiness,
  getSessionCoverage,
  rankWorkoutsByReadiness,
} from '../services/trainingAnalytics';

const RecoveryScreen = () => {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const styles = createStyles(theme);
  const navigation = useNavigation();
  const [plans, setPlans] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      const load = async () => {
        setLoading(true);
        try {
          const [planData, sessionData] = await Promise.all([
            apiService.getTrainingPlans(),
            apiService.getWorkoutSessions({ limit: 100 }),
          ]);
          setPlans(planData || []);
          setSessions(sessionData || []);
        } catch (error) {
          console.warn('Failed to load recovery context:', error);
        } finally {
          setLoading(false);
        }
      };

      load();
    }, [])
  );

  const recovery = useMemo(() => {
    const coverage = getSessionCoverage(sessions);
    const readiness = getRecoveryReadiness(coverage).sort((a, b) => a.remainingHours - b.remainingHours);
    const workouts = rankWorkoutsByReadiness(flattenWorkouts(plans), readiness).slice(0, 5);
    const readyNow = readiness.filter((group) => group.remainingHours === 0).length;

    return { readiness, workouts, readyNow };
  }, [plans, sessions]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={theme.primary} size="large" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>{t('recovery.eyebrow', 'Recovery')}</Text>
        <Text style={styles.title}>{t('recovery.title', '{count} regions ready', { count: recovery.readyNow })}</Text>
        <Text style={styles.subtitle}>{t('recovery.subtitle', 'Use this before choosing a workout so hard sessions line up with recovered muscles.')}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('recovery.muscleReadiness', 'Muscle readiness')}</Text>
        {recovery.readiness.map((group) => {
          const progress = group.remainingHours === 0
            ? 100
            : Math.max(0, Math.round(((group.recoveryHours - group.remainingHours) / group.recoveryHours) * 100));

          return (
            <View key={group.key} style={styles.muscleRow}>
              <View style={styles.muscleTop}>
                <Text style={styles.muscleLabel}>{group.label}</Text>
                <Text style={[styles.statusText, group.remainingHours === 0 && styles.statusReady]}>{group.status}</Text>
              </View>
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${progress}%` }]} />
              </View>
              <Text style={styles.metaText}>
                {group.lastDate
                  ? t('recovery.lastTrained', 'Last trained {date}', { date: new Date(group.lastDate).toLocaleDateString() })
                  : t('recovery.noRecentSession', 'No recent session logged')}
              </Text>
            </View>
          );
        })}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('recovery.bestFits', 'Best fits today')}</Text>
        {recovery.workouts.length ? recovery.workouts.map((workout) => (
          <View key={workout.id} style={styles.workoutCard}>
            <View style={styles.workoutTop}>
              <View style={styles.workoutCopy}>
                <Text style={styles.planText}>{workout.planTitle || 'Training plan'}</Text>
                <Text style={styles.workoutTitle}>{workout.title}</Text>
                <Text style={styles.metaText}>
                  {workout.durationMinutes} min / {workout.readiness.status}
                </Text>
              </View>
              <Text style={styles.scorePill}>{workout.readiness.score}</Text>
            </View>
            <TouchableOpacity style={styles.startButton} onPress={() => navigation.navigate('StartWorkout', { workout })}>
              <Text style={styles.startButtonText}>{t('common.startWorkout', 'Start Workout')}</Text>
            </TouchableOpacity>
          </View>
        )) : (
          <Text style={styles.metaText}>{t('recovery.emptyWorkouts', 'Create or generate a plan to see recovery-aware workout suggestions.')}</Text>
        )}
      </View>
    </ScrollView>
  );
};

const createStyles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  content: { padding: 20, paddingBottom: 36 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.background },
  hero: {
    backgroundColor: theme.hero,
    borderRadius: 22,
    padding: 20,
    marginBottom: 16,
  },
  eyebrow: { color: theme.primary, fontSize: 12, fontWeight: '900', textTransform: 'uppercase' },
  title: { color: theme.heroText, fontSize: 30, fontWeight: '900', marginTop: 8 },
  subtitle: { color: theme.muted, marginTop: 8, lineHeight: 21, fontWeight: '700' },
  section: {
    backgroundColor: theme.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.border,
    marginBottom: 14,
  },
  sectionTitle: { color: theme.text, fontSize: 18, fontWeight: '900', marginBottom: 12 },
  muscleRow: { marginBottom: 14 },
  muscleTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  muscleLabel: { color: theme.text, fontWeight: '900' },
  statusText: { color: theme.muted, fontWeight: '900' },
  statusReady: { color: theme.primary },
  track: { height: 9, backgroundColor: theme.surfaceAlt, borderRadius: 999, overflow: 'hidden', marginTop: 9 },
  fill: { height: 9, backgroundColor: theme.primary, borderRadius: 999 },
  metaText: { color: theme.muted, fontWeight: '700', marginTop: 5, lineHeight: 20 },
  workoutCard: {
    backgroundColor: theme.surfaceAlt,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
  },
  workoutTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  workoutCopy: { flex: 1 },
  planText: { color: theme.primary, fontSize: 12, fontWeight: '900', textTransform: 'uppercase' },
  workoutTitle: { color: theme.text, fontSize: 17, fontWeight: '900', marginTop: 4 },
  scorePill: {
    color: theme.primary,
    backgroundColor: theme.surface,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignSelf: 'flex-start',
    fontWeight: '900',
  },
  startButton: {
    backgroundColor: theme.primary,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 12,
  },
  startButtonText: { color: theme.primaryText, fontWeight: '900' },
});

export default RecoveryScreen;
