import React, { useEffect, useMemo, useState } from 'react';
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
import { useNavigation, useRoute } from '@react-navigation/native';
import * as apiService from '../services/apiService';
import { useTheme } from '../services/ThemeContext';

const goals = ['Strength', 'Hypertrophy', 'Endurance', 'Conditioning'];
const durations = [30, 45, 60, 75];
const muscleOptions = ['All', 'Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core', 'Full Body'];
const equipmentOptions = ['All', 'Bodyweight', 'Dumbbells', 'Barbell', 'Machine', 'Cable'];

const presets = {
  Strength: { sets: 5, reps: 5 },
  Hypertrophy: { sets: 4, reps: 10 },
  Endurance: { sets: 3, reps: 15 },
  Conditioning: { sets: 3, reps: 12 },
};

const CreateWorkoutScreen = () => {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const navigation = useNavigation();
  const route = useRoute();
  const { planId, selectedExercise } = route.params || {};
  const [availablePlans, setAvailablePlans] = useState([]);
  const [targetPlanId, setTargetPlanId] = useState(planId || null);
  const [title, setTitle] = useState('');
  const [goal, setGoal] = useState('Hypertrophy');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [search, setSearch] = useState('');
  const [muscle, setMuscle] = useState('All');
  const [equipment, setEquipment] = useState('All');
  const [library, setLibrary] = useState([]);
  const [selectedExercises, setSelectedExercises] = useState([]);
  const [showLibrary, setShowLibrary] = useState(true);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadPlans = async () => {
      try {
        const plans = await apiService.getTrainingPlans();
        setAvailablePlans(plans || []);
        if (!planId && plans?.length) {
          setTargetPlanId(plans[0].id);
        }
      } catch (error) {
        console.warn('Failed to load plan options:', error);
      }
    };

    loadPlans();
  }, [planId]);

  useEffect(() => {
    const timeout = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await apiService.getExerciseLibrary({
          search,
          muscle: muscle === 'All' ? '' : muscle,
          equipment: equipment === 'All' ? '' : equipment,
          limit: '40',
        });
        setLibrary(data.exercises || []);
      } catch (error) {
        console.warn('Failed to load exercise options:', error);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timeout);
  }, [search, muscle, equipment]);

  useEffect(() => {
    if (selectedExercise) {
      addExercise(selectedExercise);
      setShowLibrary(false);
    }
  }, [selectedExercise]);

  const planPreset = presets[goal];

  const generatedTitle = useMemo(() => {
    if (title.trim()) return title.trim();
    return `${goal} Session - ${durationMinutes} min`;
  }, [title, goal, durationMinutes]);

  const addExercise = (exercise) => {
    setSelectedExercises((current) => {
      if (current.some((item) => item.id === exercise.id)) {
        return current;
      }

      return [
        ...current,
        {
          ...exercise,
          sets: planPreset.sets,
          reps: planPreset.reps,
        },
      ];
    });
  };

  const removeExercise = (exerciseId) => {
    setSelectedExercises((current) => current.filter((item) => item.id !== exerciseId));
  };

  const updateExercise = (exerciseId, field, delta) => {
    setSelectedExercises((current) => current.map((item) => {
      if (item.id !== exerciseId) return item;
      return {
        ...item,
        [field]: Math.max(1, Number(item[field]) + delta),
      };
    }));
  };

  const applyPresetToSelected = () => {
    setSelectedExercises((current) => current.map((exercise) => ({
      ...exercise,
      sets: planPreset.sets,
      reps: planPreset.reps,
    })));
  };

  const saveWorkout = async () => {
    if (selectedExercises.length === 0) {
      Alert.alert('Choose exercises', 'Select at least one exercise for the workout.');
      return;
    }

    setSaving(true);

    try {
      if (!targetPlanId) {
        Alert.alert('Choose a plan', 'Create or select a training plan before saving this workout.');
        setSaving(false);
        return;
      }

      const payload = {
        title: generatedTitle,
        durationMinutes,
        date,
        notes: notes || `${goal} workout with ${selectedExercises.length} exercises.`,
        exercises: selectedExercises.map((exercise) => ({
          name: exercise.name,
          sets: exercise.sets,
          reps: exercise.reps,
        })),
      };

      await apiService.createWorkout(targetPlanId, payload);

      Alert.alert('Success', 'Workout added to your plan.');
      navigation.navigate('PlanDetail', { planId: targetPlanId });
    } catch (error) {
      console.error('Error creating workout:', error);
      Alert.alert('Error', error.message || 'Failed to create workout.');
    } finally {
      setSaving(false);
    }
  };

  const renderChip = (label, selected, onPress) => (
    <TouchableOpacity key={label} onPress={onPress} style={[styles.chip, selected && styles.chipActive]}>
      <Text style={[styles.chipText, selected && styles.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.eyebrow}>Workout builder</Text>
      <Text style={styles.title}>Pick movements, tune volume, save the routine.</Text>

      <View style={styles.panel}>
        <Text style={styles.label}>Workout name</Text>
        <TextInput
          style={styles.input}
          placeholder={generatedTitle}
          placeholderTextColor={theme.muted}
          value={title}
          onChangeText={setTitle}
        />

        <Text style={styles.label}>Goal preset</Text>
        <View style={styles.chipRow}>
          {goals.map((item) => renderChip(item, goal === item, () => setGoal(item)))}
        </View>

        <View style={styles.rowBetween}>
          <Text style={styles.label}>Duration</Text>
          <TouchableOpacity onPress={applyPresetToSelected}>
            <Text style={styles.linkText}>Apply preset</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.chipRow}>
          {durations.map((item) => renderChip(`${item} min`, durationMinutes === item, () => setDurationMinutes(item)))}
        </View>

        <Text style={styles.label}>Date</Text>
        <TextInput style={styles.input} value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" placeholderTextColor={theme.muted} />
      </View>

      <View style={styles.panel}>
        <Text style={styles.sectionTitle}>Save to plan</Text>
        {availablePlans.length ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalChips}>
            {availablePlans.map((plan) => renderChip(plan.title, targetPlanId === plan.id, () => setTargetPlanId(plan.id)))}
          </ScrollView>
        ) : (
          <Text style={styles.emptyInline}>No plans found yet. Create a training plan first.</Text>
        )}
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Selected exercises</Text>
        <Text style={styles.counter}>{selectedExercises.length}</Text>
      </View>

      {selectedExercises.length === 0 ? (
        <Text style={styles.emptyText}>Open the exercise list and tap Add on movements you want.</Text>
      ) : selectedExercises.map((exercise) => (
        <View key={exercise.id} style={styles.selectedCard}>
          <View style={styles.selectedTop}>
            <View style={styles.selectedCopy}>
              <Text style={styles.exerciseName}>{exercise.name}</Text>
              <Text style={styles.exerciseMeta}>{exercise.muscle} / {exercise.equipment}</Text>
            </View>
            <TouchableOpacity onPress={() => removeExercise(exercise.id)}>
              <Text style={styles.removeText}>Remove</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.stepperRow}>
            <Stepper styles={styles} label="Sets" value={exercise.sets} onMinus={() => updateExercise(exercise.id, 'sets', -1)} onPlus={() => updateExercise(exercise.id, 'sets', 1)} />
            <Stepper styles={styles} label="Reps" value={exercise.reps} onMinus={() => updateExercise(exercise.id, 'reps', -1)} onPlus={() => updateExercise(exercise.id, 'reps', 1)} />
          </View>
        </View>
      ))}

      <TouchableOpacity style={styles.libraryToggle} onPress={() => setShowLibrary((value) => !value)}>
        <Text style={styles.libraryToggleText}>{showLibrary ? 'Hide Exercise List' : 'Open Exercise List'}</Text>
      </TouchableOpacity>

      {showLibrary ? (
        <View style={styles.panel}>
          <Text style={styles.sectionTitle}>Exercise list</Text>
          <TextInput
            style={styles.input}
            placeholder="Search exercises"
            placeholderTextColor={theme.muted}
            value={search}
            onChangeText={setSearch}
          />

          <Text style={styles.label}>Muscle</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalChips}>
            {muscleOptions.map((item) => renderChip(item, muscle === item, () => setMuscle(item)))}
          </ScrollView>

          <Text style={styles.label}>Equipment</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalChips}>
            {equipmentOptions.map((item) => renderChip(item, equipment === item, () => setEquipment(item)))}
          </ScrollView>

          {loading ? (
            <ActivityIndicator color={theme.primary} style={styles.loader} />
          ) : library.map((exercise) => {
            const selected = selectedExercises.some((item) => item.id === exercise.id);
            return (
              <View key={exercise.id} style={styles.libraryCard}>
                <View style={styles.selectedCopy}>
                  <Text style={styles.exerciseName}>{exercise.name}</Text>
                  <Text style={styles.exerciseMeta}>{exercise.muscle} / {exercise.equipment}</Text>
                </View>
                <TouchableOpacity
                  style={[styles.addButton, selected && styles.addButtonSelected]}
                  onPress={() => addExercise(exercise)}
                  disabled={selected}
                >
                  <Text style={[styles.addButtonText, selected && styles.addButtonTextSelected]}>{selected ? 'Added' : 'Add'}</Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </View>
      ) : null}

      <Text style={styles.label}>Notes</Text>
      <TextInput
        style={[styles.input, styles.notesInput]}
        placeholder="Optional coaching notes"
        placeholderTextColor={theme.muted}
        value={notes}
        onChangeText={setNotes}
        multiline
      />

      <TouchableOpacity style={[styles.saveButton, saving && styles.saveButtonDisabled]} onPress={saveWorkout} disabled={saving}>
        <Text style={styles.saveText}>{saving ? 'Saving...' : 'Save Workout'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const Stepper = ({ styles, label, value, onMinus, onPlus }) => (
  <View style={styles.stepper}>
    <Text style={styles.stepperLabel}>{label}</Text>
    <View style={styles.stepperControls}>
      <TouchableOpacity style={styles.stepperButton} onPress={onMinus}>
        <Text style={styles.stepperButtonText}>-</Text>
      </TouchableOpacity>
      <Text style={styles.stepperValue}>{value}</Text>
      <TouchableOpacity style={styles.stepperButton} onPress={onPlus}>
        <Text style={styles.stepperButtonText}>+</Text>
      </TouchableOpacity>
    </View>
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
  eyebrow: {
    color: theme.primary,
    fontSize: 13,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  title: {
    color: theme.text,
    fontSize: 28,
    fontWeight: '900',
    marginTop: 6,
    marginBottom: 18,
  },
  panel: {
    backgroundColor: theme.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.border,
    marginBottom: 16,
  },
  label: {
    color: theme.text,
    fontWeight: '900',
    marginBottom: 8,
    marginTop: 12,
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
  notesInput: {
    minHeight: 90,
    textAlignVertical: 'top',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  horizontalChips: {
    gap: 8,
    paddingBottom: 4,
  },
  chip: {
    backgroundColor: theme.surfaceAlt,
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
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 10,
  },
  sectionTitle: {
    color: theme.text,
    fontSize: 18,
    fontWeight: '900',
  },
  counter: {
    color: theme.primary,
    fontWeight: '900',
  },
  emptyText: {
    color: theme.muted,
    backgroundColor: theme.surface,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.border,
  },
  emptyInline: {
    color: theme.muted,
    fontWeight: '700',
    lineHeight: 21,
    marginTop: 8,
  },
  selectedCard: {
    backgroundColor: theme.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.border,
  },
  selectedTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  selectedCopy: {
    flex: 1,
  },
  exerciseName: {
    color: theme.text,
    fontWeight: '900',
    fontSize: 16,
    textTransform: 'capitalize',
  },
  exerciseMeta: {
    color: theme.muted,
    marginTop: 4,
    fontWeight: '600',
  },
  removeText: {
    color: theme.danger,
    fontWeight: '800',
  },
  stepperRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 14,
  },
  stepper: {
    flex: 1,
  },
  stepperLabel: {
    color: theme.muted,
    fontWeight: '800',
    marginBottom: 6,
  },
  stepperControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.surfaceAlt,
    borderRadius: 999,
    padding: 5,
  },
  stepperButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.surface,
  },
  stepperButtonText: {
    color: theme.primary,
    fontSize: 20,
    fontWeight: '900',
  },
  stepperValue: {
    color: theme.text,
    fontWeight: '900',
  },
  linkText: {
    color: theme.primary,
    fontWeight: '900',
  },
  libraryToggle: {
    backgroundColor: theme.primarySoft,
    borderRadius: 16,
    alignItems: 'center',
    paddingVertical: 14,
    marginTop: 8,
    marginBottom: 16,
  },
  libraryToggleText: {
    color: theme.primary,
    fontWeight: '900',
  },
  loader: {
    marginTop: 16,
  },
  libraryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.surfaceAlt,
    borderRadius: 14,
    padding: 14,
    marginTop: 10,
    gap: 12,
  },
  addButton: {
    backgroundColor: theme.primary,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  addButtonSelected: {
    backgroundColor: theme.surface,
  },
  addButtonText: {
    color: theme.primaryText,
    fontWeight: '900',
  },
  addButtonTextSelected: {
    color: theme.muted,
  },
  saveButton: {
    backgroundColor: theme.hero,
    borderRadius: 16,
    alignItems: 'center',
    paddingVertical: 16,
    marginTop: 16,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveText: {
    color: theme.heroText,
    fontWeight: '900',
    fontSize: 16,
  },
});

export default CreateWorkoutScreen;
