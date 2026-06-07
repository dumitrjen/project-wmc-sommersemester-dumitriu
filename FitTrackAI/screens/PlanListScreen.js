import React, { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import * as apiService from '../services/apiService';
import { useLanguage } from '../services/LanguageContext';
import { useTheme } from '../services/ThemeContext';

const PlanListScreen = () => {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const styles = createStyles(theme);
  const navigation = useNavigation();
  const [trainingPlans, setTrainingPlans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const stats = useMemo(() => {
    const workoutCount = trainingPlans.reduce((sum, plan) => sum + (plan.workouts?.length || 0), 0);
    const totalMinutes = trainingPlans.reduce(
      (sum, plan) => sum + (plan.workouts || []).reduce((workoutSum, workout) => workoutSum + (Number(workout.durationMinutes) || 0), 0),
      0
    );

    return {
      plans: trainingPlans.length,
      workouts: workoutCount,
      minutes: totalMinutes,
    };
  }, [trainingPlans]);

  const fetchTrainingPlans = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const plans = await apiService.getTrainingPlans();
      setTrainingPlans(plans);
    } catch (err) {
      console.error('Failed to fetch training plans:', err);
      setError(err);
      Alert.alert(t('common.error', 'Error'), t('plans.loadError', 'Failed to load training plans. Please log in or try again later.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchTrainingPlans();
    }, [fetchTrainingPlans])
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{t('common.error', 'Error')}: {error.message || 'Something went wrong.'}</Text>
        <TouchableOpacity style={styles.primaryButton} onPress={fetchTrainingPlans}>
          <Text style={styles.primaryButtonText}>{t('common.retry', 'Retry')}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>{t('plans.eyebrow', 'Programs')}</Text>
        <Text style={styles.title}>{t('plans.title', 'Training plans')}</Text>
        <View style={styles.statsRow}>
          <StatBlock label={t('plans.plans', 'Plans')} value={stats.plans} styles={styles} />
          <StatBlock label={t('plans.workouts', 'Workouts')} value={stats.workouts} styles={styles} />
          <StatBlock label={t('plans.minutes', 'Minutes')} value={stats.minutes} styles={styles} />
        </View>
        <TouchableOpacity style={styles.primaryButton} onPress={() => navigation.navigate('CreatePlan')}>
          <Text style={styles.primaryButtonText}>{t('plans.createPlan', 'Create Plan')}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.quickRow}>
        <TouchableOpacity style={styles.quickCard} onPress={() => navigation.navigate('AICoach')}>
          <Text style={styles.quickTitle}>{t('plans.buildWithAi', 'Build with AI')}</Text>
          <Text style={styles.quickText}>{t('plans.buildWithAiText', 'Generate a full split from your equipment.')}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.quickCard} onPress={() => navigation.navigate('WorkoutLibrary')}>
          <Text style={styles.quickTitle}>{t('plans.browseExercises', 'Browse exercises')}</Text>
          <Text style={styles.quickText}>{t('plans.browseExercisesText', 'Search by muscle and machine.')}</Text>
        </TouchableOpacity>
      </View>

      {trainingPlans.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>{t('plans.emptyTitle', 'No plans yet')}</Text>
          <Text style={styles.emptyText}>{t('plans.emptyText', 'Create a plan, then add workouts from the guided builder or AI Coach.')}</Text>
        </View>
      ) : (
        <FlatList
          data={trainingPlans}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.planItem}
              onPress={() => navigation.navigate('PlanDetail', {
                planId: item.id,
                planTitle: item.title,
                planGoal: item.goal,
                planDifficulty: item.difficulty,
                planCreatedAt: item.createdAt,
              })}
            >
              <View style={styles.planTop}>
                <Text style={styles.planTitle}>{item.title}</Text>
                <Text style={styles.arrow}>›</Text>
              </View>
              <Text style={styles.planDetails}>{item.goal}</Text>
              <Text style={styles.badge}>{item.difficulty}</Text>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
};

const StatBlock = ({ label, value, styles }) => (
  <View style={styles.statBlock}>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const createStyles = (theme) => StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: theme.background,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.background,
    padding: 20,
  },
  header: {
    marginBottom: 18,
  },
  eyebrow: {
    color: theme.primary,
    fontSize: 13,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  title: {
    color: theme.text,
    fontSize: 31,
    fontWeight: '900',
    marginTop: 4,
    marginBottom: 16,
  },
  primaryButton: {
    backgroundColor: theme.hero,
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 14,
  },
  primaryButtonText: {
    color: theme.heroText,
    fontWeight: '900',
  },
  listContent: {
    paddingBottom: 28,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statBlock: {
    flex: 1,
    backgroundColor: theme.surface,
    borderRadius: 16,
    padding: 13,
    borderWidth: 1,
    borderColor: theme.border,
  },
  statValue: {
    color: theme.text,
    fontSize: 22,
    fontWeight: '900',
  },
  statLabel: {
    color: theme.muted,
    marginTop: 3,
    fontWeight: '800',
  },
  quickRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  quickCard: {
    flex: 1,
    backgroundColor: theme.primarySoft,
    borderRadius: 16,
    padding: 14,
  },
  quickTitle: {
    color: theme.text,
    fontWeight: '900',
  },
  quickText: {
    color: theme.muted,
    marginTop: 6,
    lineHeight: 18,
    fontSize: 13,
  },
  planItem: {
    backgroundColor: theme.surface,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.border,
  },
  planTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  planTitle: {
    flex: 1,
    color: theme.text,
    fontSize: 18,
    fontWeight: '900',
  },
  arrow: {
    color: theme.primary,
    fontSize: 28,
  },
  planDetails: {
    fontSize: 14,
    color: theme.muted,
    marginTop: 6,
  },
  badge: {
    alignSelf: 'flex-start',
    color: theme.primary,
    backgroundColor: theme.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    marginTop: 10,
    fontWeight: '900',
  },
  emptyCard: {
    backgroundColor: theme.surface,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: theme.border,
  },
  emptyTitle: {
    color: theme.text,
    fontSize: 18,
    fontWeight: '900',
  },
  emptyText: {
    color: theme.muted,
    lineHeight: 21,
    marginTop: 8,
  },
  errorText: {
    color: theme.danger,
    fontSize: 16,
    marginBottom: 10,
  },
});

export default PlanListScreen;
