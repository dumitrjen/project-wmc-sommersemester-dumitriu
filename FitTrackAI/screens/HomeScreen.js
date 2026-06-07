import React, { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useAuth } from '../services/AuthContext';
import { useLanguage } from '../services/LanguageContext';
import { useTheme } from '../services/ThemeContext';
import * as apiService from '../services/apiService';
import {
  flattenWorkouts,
  getAthleteLevel,
  getMuscleCoverage,
  getSessionCoverage,
  getSessionLevel,
  getRecoveryReadiness,
  rankWorkoutsByReadiness,
  getTrainingStreak,
} from '../services/trainingAnalytics';
import BodyHeatMap from '../components/BodyHeatMap';

const HomeScreen = () => {
  const { userData } = useAuth();
  const { t } = useLanguage();
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const navigation = useNavigation();
  const [plans, setPlans] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);

  useFocusEffect(
    useCallback(() => {
      const load = async () => {
        setLoadingStats(true);
        try {
          const [planData, sessionData] = await Promise.all([
            apiService.getTrainingPlans(),
            apiService.getWorkoutSessions({ limit: 100 }),
          ]);
          setPlans(planData || []);
          setSessions(sessionData || []);
        } catch (error) {
          console.warn('Failed to load home stats:', error);
        } finally {
          setLoadingStats(false);
        }
      };

      load();
    }, [])
  );

  const tracking = useMemo(() => {
    const workouts = flattenWorkouts(plans);
    const coverage = sessions.length ? getSessionCoverage(sessions) : getMuscleCoverage(workouts);
    const level = sessions.length ? getSessionLevel(sessions) : getAthleteLevel(workouts);
    const recovery = getRecoveryReadiness(coverage);
    const trained = coverage.filter((group) => group.count > 0).length;
    const staleGroups = coverage.filter((group) => group.count === 0).slice(0, 3);
    const streak = getTrainingStreak(sessions);
    const possibleWorkouts = rankWorkoutsByReadiness(workouts, recovery)
      .slice(0, 4);

    return { workouts, possibleWorkouts, coverage, recovery, level, trained, staleGroups, streak };
  }, [plans, sessions]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <View>
          <Text style={styles.eyebrow}>FitTrack AI</Text>
          <Text style={styles.title}>{t('home.title', 'Ready, {name}?', { name: userData?.username || 'athlete' })}</Text>
          <Text style={styles.subtitle}>{t('home.subtitle', 'Plan focused sessions, choose real exercises, and keep every workout tied to your goals.')}</Text>
        </View>
        <View style={styles.heroStats}>
          <View style={styles.statBlock}>
            <Text style={styles.statValue}>{tracking.level.level}</Text>
            <Text style={styles.statLabel}>{t('home.level', 'level')}</Text>
          </View>
          <View style={styles.statBlock}>
            <Text style={styles.statValue}>{tracking.trained}/{tracking.coverage.length}</Text>
            <Text style={styles.statLabel}>{t('home.bodyZones', 'body zones')}</Text>
          </View>
        </View>
      </View>

      <View style={styles.trackerPanel}>
        <View style={styles.sectionHeaderCompact}>
          <Text style={styles.sectionTitle}>{t('home.trainingTracker', 'Training tracker')}</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
            <Text style={styles.linkText}>{t('home.details', 'Details')}</Text>
          </TouchableOpacity>
        </View>
        {loadingStats ? (
          <ActivityIndicator color={theme.primary} />
        ) : (
          <>
            <View style={styles.levelTrack}>
              <View style={[styles.levelFill, { width: `${tracking.level.progress}%` }]} />
            </View>
            <Text style={styles.trackerText}>{tracking.level.progress}% to Level {tracking.level.level + 1} / {tracking.streak} day streak</Text>
            <View style={styles.bodyGrid}>
              <BodyHeatMap coverage={tracking.coverage} theme={theme} compact />
            </View>
            {tracking.staleGroups.length ? (
              <Text style={styles.trackerText}>{t('home.nextFocus', 'Next focus: {groups}', { groups: tracking.staleGroups.map((group) => group.label).join(', ') })}</Text>
            ) : (
              <Text style={styles.trackerText}>{t('home.fullCoverage', 'Full body coverage planned.')}</Text>
            )}
            <View style={styles.recoveryCard}>
              <View style={styles.recoveryHeader}>
                <Text style={styles.recoveryTitle}>{t('home.recoveryTiming', 'Recovery timing')}</Text>
                <TouchableOpacity onPress={() => navigation.navigate('Recovery')}>
                  <Text style={styles.linkText}>{t('home.viewAll', 'View all')}</Text>
                </TouchableOpacity>
              </View>
              {tracking.recovery.slice(0, 4).map((group) => (
                <View key={group.key} style={styles.recoveryRow}>
                  <Text style={styles.recoveryLabel}>{group.label}</Text>
                  <Text style={styles.recoveryValue}>{group.status}</Text>
                </View>
              ))}
            </View>
          </>
        )}
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{t('home.readyWorkouts', 'Ready workouts')}</Text>
        <TouchableOpacity onPress={() => navigation.navigate('PlanList')}>
          <Text style={styles.linkText}>{t('home.allPlans', 'All plans')}</Text>
        </TouchableOpacity>
      </View>

      {tracking.possibleWorkouts.length ? (
        tracking.possibleWorkouts.map((workout) => (
          <View key={workout.id} style={styles.workoutCard}>
            <View style={styles.workoutTop}>
              <View style={styles.workoutCopy}>
                <Text style={styles.workoutPlan}>{workout.planTitle || t('home.plans', 'Training plan')}</Text>
                <Text style={styles.workoutTitle}>{workout.title}</Text>
                <Text style={styles.workoutMeta}>
                  {workout.durationMinutes} min / {(workout.exercises || []).length} exercises / {workout.readiness.status}
                </Text>
              </View>
              <Text style={[styles.durationPill, workout.readiness.score < 60 && styles.recoveryPill]}>{workout.readiness.score}</Text>
            </View>
            <View style={styles.workoutActions}>
              <TouchableOpacity style={styles.startButton} onPress={() => navigation.navigate('StartWorkout', { workout })}>
                <Text style={styles.startButtonText}>{t('home.start', 'Start')}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.detailsButton} onPress={() => navigation.navigate('PlanDetail', { planId: workout.trainingPlanId })}>
                <Text style={styles.detailsButtonText}>{t('home.plan', 'Plan')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      ) : (
        <View style={styles.emptyWorkoutCard}>
          <Text style={styles.emptyWorkoutTitle}>{t('home.noWorkoutsQueued', 'No workouts queued')}</Text>
          <Text style={styles.emptyWorkoutText}>{t('home.noWorkoutsQueuedBody', 'Create a plan or ask the coach to build a routine, then your next sessions will appear here.')}</Text>
          <View style={styles.emptyActions}>
            <TouchableOpacity style={styles.startButton} onPress={() => navigation.navigate('PlanList')}>
              <Text style={styles.startButtonText}>{t('home.plans', 'Plans')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.detailsButton} onPress={() => navigation.navigate('AICoach')}>
              <Text style={styles.detailsButtonText}>{t('home.coach', 'Coach')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </ScrollView>
  );
};

const createStyles = (theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  content: {
    padding: 20,
    paddingBottom: 36,
  },
  hero: {
    backgroundColor: theme.hero,
    borderRadius: 24,
    padding: 22,
    minHeight: 230,
    justifyContent: 'space-between',
  },
  eyebrow: {
    color: theme.primary,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0,
    textTransform: 'uppercase',
  },
  title: {
    color: theme.heroText,
    fontSize: 34,
    fontWeight: '900',
    marginTop: 10,
  },
  subtitle: {
    color: theme.muted,
    marginTop: 12,
    lineHeight: 21,
    fontSize: 15,
  },
  heroStats: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  statBlock: {
    backgroundColor: theme.surfaceAlt,
    borderRadius: 16,
    padding: 14,
    flex: 1,
  },
  statValue: {
    color: theme.text,
    fontSize: 24,
    fontWeight: '900',
  },
  statLabel: {
    color: theme.muted,
    marginTop: 2,
    fontWeight: '700',
  },
  sectionHeader: {
    marginTop: 24,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionHeaderCompact: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    color: theme.text,
    fontSize: 21,
    fontWeight: '900',
  },
  linkText: {
    color: theme.primary,
    fontWeight: '800',
  },
  workoutCard: {
    backgroundColor: theme.surface,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.border,
  },
  workoutTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  trackerPanel: {
    backgroundColor: theme.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.border,
    marginTop: 16,
  },
  levelTrack: { height: 10, borderRadius: 999, backgroundColor: theme.surfaceAlt, overflow: 'hidden' },
  levelFill: { height: 10, borderRadius: 999, backgroundColor: theme.primary },
  trackerText: { color: theme.muted, fontWeight: '700', marginTop: 10, lineHeight: 20 },
  bodyGrid: { marginTop: 12 },
  recoveryCard: {
    backgroundColor: theme.surfaceAlt,
    borderRadius: 16,
    padding: 14,
    marginTop: 14,
  },
  recoveryTitle: {
    color: theme.text,
    fontWeight: '900',
  },
  recoveryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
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
  workoutCopy: {
    flex: 1,
  },
  workoutPlan: {
    color: theme.primary,
    fontWeight: '900',
    fontSize: 12,
    textTransform: 'uppercase',
  },
  workoutTitle: {
    color: theme.text,
    fontSize: 18,
    fontWeight: '900',
    marginTop: 4,
  },
  workoutMeta: {
    color: theme.muted,
    marginTop: 5,
    fontWeight: '700',
  },
  durationPill: {
    color: theme.primary,
    backgroundColor: theme.primarySoft,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignSelf: 'flex-start',
    fontWeight: '900',
  },
  recoveryPill: {
    color: theme.muted,
    backgroundColor: theme.surfaceAlt,
  },
  workoutActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  startButton: {
    flex: 1,
    backgroundColor: theme.primary,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
  },
  startButtonText: {
    color: theme.primaryText,
    fontWeight: '900',
  },
  detailsButton: {
    flex: 1,
    backgroundColor: theme.surfaceAlt,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
  },
  detailsButtonText: {
    color: theme.text,
    fontWeight: '900',
  },
  emptyWorkoutCard: {
    backgroundColor: theme.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.border,
  },
  emptyWorkoutTitle: {
    color: theme.text,
    fontWeight: '900',
    fontSize: 18,
  },
  emptyWorkoutText: {
    color: theme.muted,
    marginTop: 8,
    lineHeight: 21,
    fontWeight: '700',
  },
  emptyActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
});

export default HomeScreen;
