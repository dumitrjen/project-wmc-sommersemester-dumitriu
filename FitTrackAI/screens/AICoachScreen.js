import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { buildRoutine, generateWorkout } from '../services/workoutTemplates';
import * as apiService from '../services/apiService';
import { useLanguage } from '../services/LanguageContext';
import { useTheme } from '../services/ThemeContext';
import { getSessionCoverage } from '../services/trainingAnalytics';

const COACH_PREFS_KEY = 'fittrackCoachPreferences';
const goals = ['Fat Loss', 'Muscle Gain', 'Strength', 'Endurance'];
const levels = ['Beginner', 'Intermediate', 'Advanced'];
const times = [20, 30, 45, 60];
const routineDays = [2, 3, 4, 5, 6];

const defaultPrefs = {
  equipment: ['Bodyweight', 'Dumbbells'],
  favoriteExercises: '',
  routineDays: 3,
  level: 'Intermediate',
  defaultDuration: 45,
  weeklyTarget: 4,
  unit: 'kg',
};

const AICoachScreen = ({ route }) => {
  const navigation = useNavigation();
  const { t } = useLanguage();
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const [loading, setLoading] = useState(false);
  const [generatedWorkouts, setGeneratedWorkouts] = useState([]);
  const [weightKg, setWeightKg] = useState('70');
  const [plans, setPlans] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [selectedPlanId, setSelectedPlanId] = useState(null);
  const [saved, setSaved] = useState(false);
  const [goal, setGoal] = useState('Muscle Gain');
  const [level, setLevel] = useState(defaultPrefs.level);
  const [time, setTime] = useState(45);
  const [equipment, setEquipment] = useState(defaultPrefs.equipment);
  const [favoriteExercises, setFavoriteExercises] = useState(defaultPrefs.favoriteExercises);
  const [mode, setMode] = useState('workout');
  const [days, setDays] = useState(defaultPrefs.routineDays);

  useEffect(() => {
    const load = async () => {
      try {
        const storedWeight = await AsyncStorage.getItem('userWeightKg');
        const storedPrefs = await AsyncStorage.getItem(COACH_PREFS_KEY);

        if (storedWeight) setWeightKg(storedWeight);

        if (storedPrefs) {
          const prefs = { ...defaultPrefs, ...JSON.parse(storedPrefs) };
          setEquipment(prefs.equipment);
          setFavoriteExercises(prefs.favoriteExercises);
          setDays(prefs.routineDays);
          setLevel(prefs.level);
          setTime(prefs.defaultDuration || 45);
        }

        const [planData, sessionData] = await Promise.all([
          apiService.getTrainingPlans(),
          apiService.getWorkoutSessions({ limit: 20 }),
        ]);
        setPlans(planData || []);
        if (!selectedPlanId && planData?.length) {
          setSelectedPlanId(planData[0].id);
        }
        setSessions(sessionData || []);
      } catch (error) {
        console.warn('Failed to load AI coach context:', error.message);
      }
    };

    load();
  }, []);

  useEffect(() => {
    if (route?.params?.selectedTemplate) {
      const selectedTemplate = route.params.selectedTemplate;
      setGoal(selectedTemplate.goal);
      setTime(selectedTemplate.data.defaultTime || 30);
      setLevel(selectedTemplate.data.defaultLevel || 'Intermediate');
    }
  }, [route?.params]);

  const persistCoachPrefs = async (nextPrefs) => {
    await AsyncStorage.setItem(COACH_PREFS_KEY, JSON.stringify(nextPrefs));
  };

  const persistWeight = async (value) => {
    await AsyncStorage.setItem('userWeightKg', String(value));
  };

  const generateSuggestion = async () => {
    setLoading(true);
    try {
      const commonInput = {
        goal,
        time,
        level,
        equipment,
        favoriteExercises,
        weightKg: Number(weightKg) || 70,
      };

      const workouts = mode === 'routine'
        ? buildRoutine({ ...commonInput, days })
        : [generateWorkout(commonInput)];

      setGeneratedWorkouts(workouts);
      setSaved(false);
      await persistCoachPrefs({ ...defaultPrefs, equipment, favoriteExercises, routineDays: days, level, defaultDuration: time });
      await persistWeight(weightKg);
    } catch (error) {
      console.error('Error generating workout suggestion:', error);
      Alert.alert(t('common.error', 'Error'), t('coach.generateError', 'Failed to generate a routine. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  const saveGenerated = async () => {
    if (generatedWorkouts.length === 0) return;
    if (!selectedPlanId) {
      Alert.alert(t('coach.choosePlanTitle', 'Choose a plan'), t('coach.choosePlanMessage', 'Select a training plan before saving the generated workout.'));
      return;
    }

    setLoading(true);
    try {
      await Promise.all(generatedWorkouts.map((workout) => apiService.createGeneratedWorkout({
        title: workout.title,
        durationMinutes: workout.durationMinutes,
        notes: workout.notes,
        trainingPlanId: selectedPlanId,
        exercises: workout.exercises.map((exercise) => ({
          name: exercise.name,
          sets: exercise.sets || 0,
          reps: exercise.reps || null,
          estimatedSeconds: exercise.estimatedSeconds,
        })),
      })));

      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      navigation.navigate('PlanDetail', { planId: selectedPlanId });
    } catch (error) {
      console.error('Failed to save generated routine:', error);
      Alert.alert('Save failed', error.message || t('coach.saveFailed', 'Could not save generated workout.'));
    } finally {
      setLoading(false);
    }
  };

  const renderChip = (label, selected, onPress) => (
    <TouchableOpacity key={label} onPress={onPress} style={[styles.chip, selected && styles.chipActive]}>
      <Text style={[styles.chipText, selected && styles.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );

  const recentContext = getSessionCoverage(sessions);
  const freshFocus = recentContext.filter((group) => group.count === 0).slice(0, 3).map((group) => group.label);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.eyebrow}>{t('coach.eyebrow', 'AI Coach')}</Text>
      <Text style={styles.title}>{t('coach.title', 'Build the next session.')}</Text>

      <View style={styles.segment}>
        {[
          ['workout', t('coach.oneWorkout', 'One workout')],
          ['routine', t('coach.fullRoutine', 'Full routine')],
        ].map(([value, label]) => (
          <TouchableOpacity key={value} onPress={() => setMode(value)} style={[styles.segmentButton, mode === value && styles.segmentButtonActive]}>
            <Text style={[styles.segmentText, mode === value && styles.segmentTextActive]}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>{t('coach.goal', 'Goal')}</Text>
      <View style={styles.chipRow}>{goals.map((item) => renderChip(item, goal === item, () => setGoal(item)))}</View>

      <Text style={styles.label}>{t('coach.experience', 'Experience')}</Text>
      <View style={styles.chipRow}>{levels.map((item) => renderChip(item, level === item, () => setLevel(item)))}</View>

      <Text style={styles.label}>{t('coach.timePerWorkout', 'Time per workout')}</Text>
      <View style={styles.chipRow}>{times.map((item) => renderChip(`${item} min`, time === item, () => setTime(item)))}</View>

      {mode === 'routine' ? (
        <>
          <Text style={styles.label}>{t('coach.trainingDays', 'Training days')}</Text>
          <View style={styles.chipRow}>{routineDays.map((item) => renderChip(`${item} days`, days === item, () => setDays(item)))}</View>
        </>
      ) : null}

      <View style={styles.contextCard}>
        <View style={styles.contextHeader}>
          <Text style={styles.contextTitle}>{t('coach.currentSetup', 'Current setup')}</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Settings')}>
            <Text style={styles.contextLink}>{t('common.edit', 'Edit')}</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.contextText}>
          {t('coach.usingSetup', 'Using {equipment} with {favorites}.', {
            equipment: equipment.join(', '),
            favorites: favoriteExercises || t('coach.noFavoriteLifts', 'no favorite lifts set'),
          })}
        </Text>
        <Text style={styles.contextText}>
          {t('coach.recentHistory', 'Recent history: {count}. {focus}', {
            count: sessions.length
              ? t('coach.completedSessions', '{count} completed sessions loaded', { count: sessions.length })
              : t('coach.noSessions', 'no completed sessions yet'),
            focus: freshFocus.length
              ? t('coach.weakSpots', 'Next weak spots: {groups}.', { groups: freshFocus.join(', ') })
              : t('coach.balanced', 'Coverage looks balanced.'),
          })}
        </Text>
      </View>

      <Text style={styles.label}>{t('coach.weightEstimate', 'Weight for calorie estimate')}</Text>
      <TextInput
        style={styles.input}
        placeholder="Weight in kg"
        placeholderTextColor={theme.muted}
        value={String(weightKg)}
        keyboardType="numeric"
        onChangeText={setWeightKg}
      />

      <TouchableOpacity style={styles.generateButton} onPress={generateSuggestion} disabled={loading}>
        <Text style={styles.generateButtonText}>
          {loading ? t('coach.building', 'Building...') : mode === 'routine' ? t('coach.buildRoutine', 'Build Routine') : t('coach.generateWorkout', 'Generate Workout')}
        </Text>
      </TouchableOpacity>

      {loading && <ActivityIndicator size="large" color={theme.primary} style={styles.activityIndicator} />}

      {generatedWorkouts.length ? (
        <View style={styles.suggestionBox}>
          {saved && <View style={styles.savedBanner}><Text style={styles.savedBannerText}>{t('common.saved', 'Saved')}</Text></View>}

          {generatedWorkouts.map((workout) => (
            <View key={workout.title} style={styles.workoutBlock}>
              <Text style={styles.suggestionTitle}>{workout.title}</Text>
              <Text style={styles.suggestionMeta}>
                {workout.caloriesEstimate} kcal / {workout.durationMinutes || '?'} min
              </Text>
              <Text style={styles.suggestionText}>{workout.notes}</Text>

              {workout.exercises.map((exercise) => (
                <View key={`${workout.title}-${exercise.name}`} style={styles.exerciseRow}>
                  <View style={styles.exerciseLeft}>
                    <Text style={styles.exerciseName}>{exercise.name}</Text>
                    <Text style={styles.exerciseMeta}>{exercise.muscle} / {exercise.equipment}</Text>
                  </View>
                  <Text style={styles.exerciseDose}>
                    {exercise.reps ? `${exercise.sets} x ${exercise.reps}` : formatSeconds(exercise.estimatedSeconds)}
                  </Text>
                </View>
              ))}
            </View>
          ))}

          <View style={styles.planSection}>
            <Text style={styles.planSectionLabel}>{t('coach.saveToPlan', 'Save to training plan')}</Text>
            {plans.length ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.planScroll}>
                {plans.map((plan) => renderChip(plan.title, selectedPlanId === plan.id, () => setSelectedPlanId(plan.id)))}
              </ScrollView>
            ) : (
              <Text style={styles.noPlanText}>{t('coach.noPlans', 'No plans found yet. Create a plan before saving generated workouts.')}</Text>
            )}

            <TouchableOpacity style={styles.saveButton} onPress={saveGenerated}>
              <Text style={styles.saveButtonText}>{mode === 'routine' ? t('coach.saveRoutine', 'Save Routine') : t('coach.saveWorkout', 'Save Workout')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : null}
    </ScrollView>
  );
};

function formatSeconds(sec) {
  const seconds = Math.round(sec || 0);
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${minutes}:${remainder.toString().padStart(2, '0')}`;
}

const createStyles = (theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  content: {
    padding: 20,
    paddingBottom: 36,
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
  segment: {
    flexDirection: 'row',
    backgroundColor: theme.surfaceAlt,
    borderRadius: 16,
    padding: 4,
    marginBottom: 16,
  },
  segmentButton: {
    flex: 1,
    alignItems: 'center',
    borderRadius: 13,
    paddingVertical: 11,
  },
  segmentButtonActive: {
    backgroundColor: theme.primary,
  },
  segmentText: {
    color: theme.muted,
    fontWeight: '900',
  },
  segmentTextActive: {
    color: theme.primaryText,
  },
  label: {
    color: theme.text,
    fontWeight: '900',
    marginBottom: 8,
    marginTop: 12,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 6,
  },
  chipActive: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
  },
  chipText: {
    color: theme.text,
    fontWeight: '800',
  },
  chipTextActive: {
    color: theme.primaryText,
  },
  input: {
    backgroundColor: theme.input,
    color: theme.text,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderWidth: 1,
    borderColor: theme.border,
  },
  contextCard: {
    backgroundColor: theme.surface,
    borderRadius: 18,
    padding: 16,
    marginTop: 14,
    borderWidth: 1,
    borderColor: theme.border,
  },
  contextHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  contextTitle: {
    color: theme.text,
    fontWeight: '900',
    fontSize: 16,
  },
  contextLink: {
    color: theme.primary,
    fontWeight: '900',
  },
  contextText: {
    color: theme.muted,
    lineHeight: 21,
    fontWeight: '700',
  },
  generateButton: {
    backgroundColor: theme.hero,
    borderRadius: 16,
    alignItems: 'center',
    paddingVertical: 16,
    marginTop: 20,
  },
  generateButtonText: {
    color: theme.heroText,
    fontWeight: '900',
    fontSize: 16,
  },
  activityIndicator: {
    marginVertical: 20,
  },
  suggestionBox: {
    backgroundColor: theme.surface,
    padding: 18,
    borderRadius: 18,
    marginTop: 20,
    borderWidth: 1,
    borderColor: theme.border,
  },
  savedBanner: {
    position: 'absolute',
    right: 14,
    top: -12,
    backgroundColor: theme.primary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  savedBannerText: {
    color: theme.primaryText,
    fontWeight: '900',
  },
  workoutBlock: {
    paddingBottom: 18,
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  suggestionTitle: {
    color: theme.text,
    fontSize: 21,
    fontWeight: '900',
  },
  suggestionMeta: {
    color: theme.primary,
    marginTop: 6,
    fontWeight: '800',
  },
  suggestionText: {
    color: theme.muted,
    lineHeight: 21,
    marginTop: 12,
  },
  exerciseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: theme.border,
    gap: 12,
  },
  exerciseLeft: {
    flex: 1,
  },
  exerciseName: {
    color: theme.text,
    fontWeight: '900',
  },
  exerciseMeta: {
    color: theme.muted,
    marginTop: 3,
  },
  exerciseDose: {
    color: theme.primary,
    fontWeight: '900',
  },
  planSection: {
    marginTop: 4,
  },
  planSectionLabel: {
    color: theme.text,
    fontWeight: '900',
  },
  planScroll: {
    paddingVertical: 10,
  },
  noPlanText: {
    color: theme.muted,
    marginTop: 10,
  },
  saveButton: {
    backgroundColor: theme.primary,
    borderRadius: 14,
    alignItems: 'center',
    paddingVertical: 14,
    marginTop: 12,
  },
  saveButtonText: {
    color: theme.primaryText,
    fontWeight: '900',
  },
});

export default AICoachScreen;
