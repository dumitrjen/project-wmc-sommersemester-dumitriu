import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as apiService from '../services/apiService';
import { useLanguage } from '../services/LanguageContext';
import { useTheme } from '../services/ThemeContext';

const StartWorkoutScreen = () => {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const styles = createStyles(theme);
  const navigation = useNavigation();
  const route = useRoute();
  const workout = route.params?.workout;
  const startedAt = useMemo(() => new Date(), []);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [sets, setSets] = useState(() => {
    const exercises = workout?.exercises?.length ? workout.exercises : [];
    return exercises.flatMap((exercise) => {
      const count = Math.max(1, Number(exercise.sets) || 1);
      return Array.from({ length: count }, (_, index) => ({
        localId: `${exercise.id || exercise.name}-${index + 1}`,
        exerciseId: exercise.id,
        exerciseName: exercise.name,
        setNumber: index + 1,
        reps: exercise.reps || '',
        weightKg: '',
        completed: true,
      }));
    });
  });

  const groupedSets = useMemo(() => {
    return sets.reduce((acc, set) => {
      if (!acc[set.exerciseName]) acc[set.exerciseName] = [];
      acc[set.exerciseName].push(set);
      return acc;
    }, {});
  }, [sets]);

  const completedSets = sets.filter((set) => set.completed).length;
  const totalVolume = sets.reduce((sum, set) => (
    set.completed ? sum + ((Number(set.reps) || 0) * (Number(set.weightKg) || 0)) : sum
  ), 0);

  const updateSet = (localId, field, value) => {
    setSets((current) => current.map((set) => (
      set.localId === localId ? { ...set, [field]: value } : set
    )));
  };

  const finishWorkout = async () => {
    if (!workout) {
      Alert.alert(t('workoutSession.missingTitle', 'Missing workout'), t('workoutSession.missingMessage', 'Open this screen from a workout first.'));
      return;
    }

    if (!sets.some((set) => set.completed)) {
      Alert.alert(t('workoutSession.noSetsTitle', 'No sets completed'), t('workoutSession.noSetsMessage', 'Mark at least one set as completed.'));
      return;
    }

    const completedAt = new Date();
    const durationMinutes = Math.max(1, Math.round((completedAt - startedAt) / (1000 * 60)));

    setSaving(true);
    try {
      await apiService.createWorkoutSession({
        workoutId: workout.id,
        title: workout.title,
        startedAt: startedAt.toISOString(),
        completedAt: completedAt.toISOString(),
        durationMinutes,
        notes,
        loggedSets: sets.map((set) => ({
          exerciseId: set.exerciseId,
          exerciseName: set.exerciseName,
          setNumber: set.setNumber,
          reps: set.reps === '' ? null : Number(set.reps),
          weightKg: set.weightKg === '' ? null : Number(set.weightKg),
          completed: set.completed,
        })),
      });

      Alert.alert(t('workoutSession.loggedTitle', 'Workout logged'), t('workoutSession.loggedMessage', 'Your session was added to history.'));
      navigation.navigate('History');
    } catch (error) {
      Alert.alert('Save failed', error.message || t('workoutSession.saveFailed', 'Could not log workout.'));
    } finally {
      setSaving(false);
    }
  };

  if (!workout) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyTitle}>{t('workoutSession.noWorkoutSelected', 'No workout selected')}</Text>
        <TouchableOpacity style={styles.primaryButton} onPress={() => navigation.goBack()}>
          <Text style={styles.primaryButtonText}>{t('workoutSession.goBack', 'Go Back')}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>{t('workoutSession.live', 'Live session')}</Text>
        <Text style={styles.title}>{workout.title}</Text>
        <View style={styles.statsRow}>
          <Stat styles={styles} label={t('workoutSession.sets', 'Sets')} value={`${completedSets}/${sets.length}`} />
          <Stat styles={styles} label={t('workoutSession.volume', 'Volume')} value={`${Math.round(totalVolume)} kg`} />
        </View>
      </View>

      {Object.entries(groupedSets).map(([exerciseName, exerciseSets]) => (
        <View key={exerciseName} style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{exerciseName}</Text>
            <TouchableOpacity onPress={() => navigation.navigate('ExerciseDetail', { exercise: { name: exerciseName } })}>
              <Text style={styles.linkText}>{t('common.details', 'Details')}</Text>
            </TouchableOpacity>
          </View>

          {exerciseSets.map((set) => (
            <View key={set.localId} style={styles.setRow}>
              <TouchableOpacity
                style={[styles.check, set.completed && styles.checkActive]}
                onPress={() => updateSet(set.localId, 'completed', !set.completed)}
              >
                <Text style={[styles.checkText, set.completed && styles.checkTextActive]}>{set.completed ? '✓' : ''}</Text>
              </TouchableOpacity>
              <Text style={styles.setNumber}>{t('workoutSession.set', 'Set')} {set.setNumber}</Text>
              <TextInput
                style={styles.smallInput}
                value={String(set.reps)}
                onChangeText={(value) => updateSet(set.localId, 'reps', value)}
                keyboardType="numeric"
                placeholder={t('workoutSession.reps', 'reps')}
                placeholderTextColor={theme.muted}
              />
              <TextInput
                style={styles.smallInput}
                value={String(set.weightKg)}
                onChangeText={(value) => updateSet(set.localId, 'weightKg', value)}
                keyboardType="numeric"
                placeholder="kg"
                placeholderTextColor={theme.muted}
              />
            </View>
          ))}
        </View>
      ))}

      <Text style={styles.label}>{t('workoutSession.sessionNotes', 'Session notes')}</Text>
      <TextInput
        style={[styles.input, styles.notesInput]}
        value={notes}
        onChangeText={setNotes}
        placeholder={t('workoutSession.notesPlaceholder', 'How did it feel?')}
        placeholderTextColor={theme.muted}
        multiline
      />

      <TouchableOpacity style={styles.primaryButton} onPress={finishWorkout} disabled={saving}>
        <Text style={styles.primaryButtonText}>{saving ? t('workoutSession.finishing', 'Saving...') : t('workoutSession.finish', 'Finish Workout')}</Text>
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
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.background, padding: 20 },
  hero: { backgroundColor: theme.hero, borderRadius: 22, padding: 20, marginBottom: 16 },
  eyebrow: { color: theme.primary, fontSize: 12, fontWeight: '900', textTransform: 'uppercase' },
  title: { color: theme.heroText, fontSize: 28, fontWeight: '900', marginTop: 8 },
  statsRow: { flexDirection: 'row', gap: 10, marginTop: 18 },
  statCard: { flex: 1, backgroundColor: theme.surfaceAlt, borderRadius: 14, padding: 12 },
  statValue: { color: theme.text, fontSize: 20, fontWeight: '900' },
  statLabel: { color: theme.muted, fontWeight: '800', marginTop: 2 },
  section: { backgroundColor: theme.surface, borderRadius: 18, padding: 14, borderWidth: 1, borderColor: theme.border, marginBottom: 12 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  sectionTitle: { color: theme.text, fontSize: 17, fontWeight: '900', flex: 1 },
  linkText: { color: theme.primary, fontWeight: '900' },
  setRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  check: { width: 30, height: 30, borderRadius: 15, borderWidth: 1, borderColor: theme.border, alignItems: 'center', justifyContent: 'center' },
  checkActive: { backgroundColor: theme.primary, borderColor: theme.primary },
  checkText: { color: theme.muted, fontWeight: '900' },
  checkTextActive: { color: theme.primaryText },
  setNumber: { color: theme.text, fontWeight: '900', width: 54 },
  smallInput: { flex: 1, backgroundColor: theme.input, color: theme.text, borderRadius: 12, padding: 10, borderWidth: 1, borderColor: theme.border, fontWeight: '800' },
  label: { color: theme.text, fontWeight: '900', marginBottom: 8, marginTop: 4 },
  input: { backgroundColor: theme.input, color: theme.text, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: theme.border, fontWeight: '700' },
  notesInput: { minHeight: 86, textAlignVertical: 'top', marginBottom: 14 },
  primaryButton: { backgroundColor: theme.primary, borderRadius: 16, paddingVertical: 16, alignItems: 'center' },
  primaryButtonText: { color: theme.primaryText, fontWeight: '900' },
  emptyTitle: { color: theme.text, fontSize: 20, fontWeight: '900', marginBottom: 12 },
});

export default StartWorkoutScreen;
