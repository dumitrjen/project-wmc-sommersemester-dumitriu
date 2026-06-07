import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import * as apiService from '../services/apiService';
import { useTheme } from '../services/ThemeContext';

const trainingPlanEditSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  goal: z.string().min(1, 'Goal is required'),
  difficulty: z.string().min(1, 'Difficulty is required'),
});

const PlanDetailScreen = () => {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const navigation = useNavigation();
  const route = useRoute();
  const { planId } = route.params;
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState(null);

  const { control, handleSubmit, formState: { errors }, setValue } = useForm({
    resolver: zodResolver(trainingPlanEditSchema),
    defaultValues: {
      title: '',
      goal: '',
      difficulty: '',
    },
  });

  const fetchPlanDetails = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const fetchedPlan = await apiService.getTrainingPlanById(planId);
      setPlan(fetchedPlan);
      setValue('title', fetchedPlan.title);
      setValue('goal', fetchedPlan.goal);
      setValue('difficulty', fetchedPlan.difficulty);
    } catch (err) {
      console.error('Error fetching plan details:', err);
      setError(err);
      Alert.alert('Error', err.message || 'Failed to load training plan.');
    } finally {
      setLoading(false);
    }
  }, [planId, setValue]);

  useFocusEffect(
    useCallback(() => {
      fetchPlanDetails();
    }, [fetchPlanDetails])
  );

  const stats = useMemo(() => {
    const workouts = plan?.workouts || [];
    const totalMinutes = workouts.reduce((sum, workout) => sum + (Number(workout.durationMinutes) || 0), 0);
    return {
      workouts: workouts.length,
      totalMinutes,
      averageMinutes: workouts.length ? Math.round(totalMinutes / workouts.length) : 0,
    };
  }, [plan]);

  const handleDeletePlan = async () => {
    Alert.alert(
      'Delete Plan',
      'Are you sure you want to delete this training plan? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          onPress: async () => {
            try {
              await apiService.deleteTrainingPlan(planId);
              Alert.alert('Success', 'Training plan deleted successfully.');
              navigation.goBack();
            } catch (err) {
              console.error('Error deleting plan:', err);
              Alert.alert('Error', err.message || 'Failed to delete training plan.');
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  const handleDeleteWorkout = async (workoutId) => {
    Alert.alert(
      'Delete Workout',
      'Are you sure you want to delete this workout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          onPress: async () => {
            try {
              await apiService.deleteWorkout(workoutId);
              fetchPlanDetails();
            } catch (err) {
              console.error('Error deleting workout:', err);
              Alert.alert('Error', err.message || 'Failed to delete workout.');
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  const handleUpdatePlan = async (data) => {
    setLoading(true);
    try {
      await apiService.updateTrainingPlan(planId, data);
      setIsEditing(false);
      fetchPlanDetails();
    } catch (err) {
      console.error('Error updating plan:', err);
      Alert.alert('Error', err.message || 'Failed to update training plan.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  if (error || !plan) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error?.message || 'No plan data available.'}</Text>
        <TouchableOpacity style={styles.primaryButton} onPress={fetchPlanDetails}>
          <Text style={styles.primaryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (isEditing) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.eyebrow}>Edit program</Text>
        <Text style={styles.title}>Update plan details</Text>

        <EditField control={control} errors={errors} name="title" placeholder="Plan title" styles={styles} theme={theme} />
        <EditField control={control} errors={errors} name="goal" placeholder="Goal" styles={styles} theme={theme} />
        <EditField control={control} errors={errors} name="difficulty" placeholder="Difficulty" styles={styles} theme={theme} />

        <TouchableOpacity style={styles.primaryButton} onPress={handleSubmit(handleUpdatePlan)}>
          <Text style={styles.primaryButtonText}>Save Changes</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryButton} onPress={() => setIsEditing(false)}>
          <Text style={styles.secondaryButtonText}>Cancel</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>Training plan</Text>
        <Text style={styles.heroTitle}>{plan.title}</Text>
        <Text style={styles.heroSubtitle}>{plan.goal} / {plan.difficulty}</Text>

        <View style={styles.statsRow}>
          <StatCard label="Workouts" value={stats.workouts} styles={styles} />
          <StatCard label="Minutes" value={stats.totalMinutes} styles={styles} />
          <StatCard label="Avg min" value={stats.averageMinutes} styles={styles} />
        </View>
      </View>

      <View style={styles.actionRow}>
        <TouchableOpacity style={styles.primaryAction} onPress={() => navigation.navigate('CreateWorkout', { planId: plan.id })}>
          <Text style={styles.primaryActionText}>Add Workout</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryAction} onPress={() => setIsEditing(true)}>
          <Text style={styles.secondaryActionText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.dangerAction} onPress={handleDeletePlan}>
          <Text style={styles.dangerActionText}>Delete</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Workouts</Text>
        <Text style={styles.sectionMeta}>{plan.workouts.length}</Text>
      </View>

      {plan.workouts.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>No workouts yet</Text>
          <Text style={styles.emptyText}>Add a workout from the guided builder or generate a full routine with AI Coach.</Text>
        </View>
      ) : (
        <FlatList
          data={plan.workouts}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          renderItem={({ item }) => (
            <View style={styles.workoutItem}>
              <View style={styles.workoutTop}>
                <View style={styles.workoutCopy}>
                  <Text style={styles.workoutTitle}>{item.title}</Text>
                  <Text style={styles.workoutDetails}>
                    {item.durationMinutes} min / {new Date(item.date).toLocaleDateString()}
                  </Text>
                </View>
                <Text style={styles.durationBadge}>{item.durationMinutes}m</Text>
              </View>

              {item.notes ? <Text style={styles.notesText}>{item.notes}</Text> : null}

              <View style={styles.workoutActions}>
                <TouchableOpacity
                  onPress={() => navigation.navigate('StartWorkout', { workout: item })}
                  style={styles.smallStartButton}
                >
                  <Text style={styles.smallStartButtonText}>Start</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => navigation.navigate('WorkoutEdit', { workout: item })}
                  style={styles.smallButton}
                >
                  <Text style={styles.smallButtonText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleDeleteWorkout(item.id)} style={styles.smallDangerButton}>
                  <Text style={styles.smallDangerButtonText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </ScrollView>
  );
};

const EditField = ({ control, errors, name, placeholder, styles, theme }) => (
  <>
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, onBlur, value } }) => (
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={theme.muted}
          onBlur={onBlur}
          onChangeText={onChange}
          value={value}
        />
      )}
    />
    {errors[name] && <Text style={styles.errorText}>{errors[name].message}</Text>}
  </>
);

const StatCard = ({ label, value, styles }) => (
  <View style={styles.statCard}>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const createStyles = (theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  content: {
    padding: 20,
    paddingBottom: 36,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: theme.background,
  },
  hero: {
    backgroundColor: theme.hero,
    borderRadius: 22,
    padding: 20,
    marginBottom: 16,
  },
  eyebrow: {
    color: theme.primary,
    fontSize: 13,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  title: {
    color: theme.text,
    fontSize: 30,
    fontWeight: '900',
    marginTop: 6,
    marginBottom: 18,
  },
  heroTitle: {
    color: theme.heroText,
    fontSize: 30,
    fontWeight: '900',
    marginTop: 8,
  },
  heroSubtitle: {
    color: theme.muted,
    marginTop: 8,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: theme.surfaceAlt,
    borderRadius: 14,
    padding: 12,
  },
  statValue: {
    color: theme.text,
    fontSize: 21,
    fontWeight: '900',
  },
  statLabel: {
    color: theme.muted,
    fontWeight: '800',
    marginTop: 2,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  primaryAction: {
    flex: 1.4,
    backgroundColor: theme.primary,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryActionText: {
    color: theme.primaryText,
    fontWeight: '900',
  },
  secondaryAction: {
    flex: 1,
    backgroundColor: theme.surface,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.border,
  },
  secondaryActionText: {
    color: theme.text,
    fontWeight: '900',
  },
  dangerAction: {
    flex: 1,
    backgroundColor: theme.surface,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.border,
  },
  dangerActionText: {
    color: theme.danger,
    fontWeight: '900',
  },
  sectionHeader: {
    marginTop: 24,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    color: theme.text,
    fontSize: 21,
    fontWeight: '900',
  },
  sectionMeta: {
    color: theme.primary,
    fontWeight: '900',
  },
  workoutItem: {
    backgroundColor: theme.surface,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.border,
  },
  workoutTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  workoutCopy: {
    flex: 1,
  },
  workoutTitle: {
    color: theme.text,
    fontSize: 17,
    fontWeight: '900',
  },
  workoutDetails: {
    color: theme.muted,
    marginTop: 5,
    fontWeight: '700',
  },
  durationBadge: {
    color: theme.primary,
    backgroundColor: theme.primarySoft,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    alignSelf: 'flex-start',
    fontWeight: '900',
  },
  notesText: {
    color: theme.muted,
    lineHeight: 20,
    marginTop: 10,
  },
  workoutActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  smallButton: {
    backgroundColor: theme.primarySoft,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  smallStartButton: {
    backgroundColor: theme.primary,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  smallStartButtonText: {
    color: theme.primaryText,
    fontWeight: '900',
  },
  smallButtonText: {
    color: theme.primary,
    fontWeight: '900',
  },
  smallDangerButton: {
    backgroundColor: theme.surfaceAlt,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  smallDangerButtonText: {
    color: theme.danger,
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
  input: {
    backgroundColor: theme.input,
    color: theme.text,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderWidth: 1,
    borderColor: theme.border,
    marginBottom: 10,
  },
  primaryButton: {
    backgroundColor: theme.hero,
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 8,
  },
  primaryButtonText: {
    color: theme.heroText,
    fontWeight: '900',
  },
  secondaryButton: {
    backgroundColor: theme.surface,
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 10,
    borderWidth: 1,
    borderColor: theme.border,
  },
  secondaryButtonText: {
    color: theme.text,
    fontWeight: '900',
  },
  errorText: {
    color: theme.danger,
    marginBottom: 10,
    fontWeight: '700',
  },
});

export default PlanDetailScreen;
