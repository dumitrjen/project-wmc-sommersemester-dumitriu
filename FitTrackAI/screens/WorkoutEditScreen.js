import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import * as apiService from '../services/apiService';
import { useTheme } from '../services/ThemeContext';

const durations = [20, 30, 45, 60, 75];

const workoutEditSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  durationMinutes: z
    .string()
    .regex(/^\d+$/, 'Duration must be a number')
    .transform(Number)
    .refine((value) => value > 0, 'Duration must be positive'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD'),
  notes: z.string().optional(),
});

const formatDateInput = (value) => {
  if (!value) return new Date().toISOString().split('T')[0];
  return new Date(value).toISOString().split('T')[0];
};

const WorkoutEditScreen = () => {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const navigation = useNavigation();
  const route = useRoute();
  const workout = route.params?.workout;
  const [saving, setSaving] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(workoutEditSchema),
    defaultValues: {
      title: workout?.title || '',
      durationMinutes: workout?.durationMinutes ? String(workout.durationMinutes) : '',
      date: formatDateInput(workout?.date),
      notes: workout?.notes || '',
    },
  });

  const selectedDuration = Number(watch('durationMinutes'));

  const onSubmit = async (data) => {
    if (!workout?.id) {
      Alert.alert('Error', 'No workout selected.');
      return;
    }

    setSaving(true);

    try {
      await apiService.updateWorkout(workout.id, data);
      Alert.alert('Success', 'Workout updated successfully.');
      navigation.goBack();
    } catch (error) {
      console.error('Error updating workout:', error);
      Alert.alert('Error', error.message || 'Failed to update workout.');
    } finally {
      setSaving(false);
    }
  };

  if (!workout) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>No workout selected.</Text>
        <TouchableOpacity style={styles.primaryButton} onPress={() => navigation.goBack()}>
          <Text style={styles.primaryButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.eyebrow}>Edit workout</Text>
      <Text style={styles.title}>{workout.title}</Text>

      <Controller
        control={control}
        name="title"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput style={styles.input} placeholder="Workout Title" placeholderTextColor={theme.muted} onBlur={onBlur} onChangeText={onChange} value={value} />
        )}
      />
      {errors.title && <Text style={styles.errorText}>{errors.title.message}</Text>}

      <Text style={styles.label}>Duration</Text>
      <View style={styles.chipRow}>
        {durations.map((duration) => {
          const selected = selectedDuration === duration;
          return (
            <TouchableOpacity key={duration} style={[styles.chip, selected && styles.chipActive]} onPress={() => setValue('durationMinutes', String(duration))}>
              <Text style={[styles.chipText, selected && styles.chipTextActive]}>{duration} min</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Controller
        control={control}
        name="durationMinutes"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput style={styles.input} placeholder="Custom duration" placeholderTextColor={theme.muted} onBlur={onBlur} onChangeText={onChange} value={String(value)} keyboardType="numeric" />
        )}
      />
      {errors.durationMinutes && <Text style={styles.errorText}>{errors.durationMinutes.message}</Text>}

      <Controller
        control={control}
        name="date"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput style={styles.input} placeholder="Date (YYYY-MM-DD)" placeholderTextColor={theme.muted} onBlur={onBlur} onChangeText={onChange} value={value} />
        )}
      />
      {errors.date && <Text style={styles.errorText}>{errors.date.message}</Text>}

      <Controller
        control={control}
        name="notes"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput style={[styles.input, styles.notesInput]} placeholder="Notes" placeholderTextColor={theme.muted} onBlur={onBlur} onChangeText={onChange} value={value} multiline />
        )}
      />

      <TouchableOpacity style={[styles.primaryButton, saving && styles.disabled]} onPress={handleSubmit(onSubmit)} disabled={saving}>
        <Text style={styles.primaryButtonText}>{saving ? 'Saving...' : 'Save Changes'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const createStyles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  content: { padding: 20, paddingBottom: 36 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20, backgroundColor: theme.background },
  eyebrow: { color: theme.primary, fontSize: 13, fontWeight: '900', textTransform: 'uppercase' },
  title: { color: theme.text, fontSize: 30, fontWeight: '900', marginTop: 6, marginBottom: 18 },
  label: { color: theme.text, fontWeight: '900', marginBottom: 8, marginTop: 12 },
  input: {
    width: '100%',
    padding: 15,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 14,
    marginBottom: 10,
    backgroundColor: theme.input,
    color: theme.text,
    fontSize: 16,
  },
  notesInput: { minHeight: 110, textAlignVertical: 'top' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  chip: {
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  chipActive: { backgroundColor: theme.primary, borderColor: theme.primary },
  chipText: { color: theme.text, fontWeight: '800' },
  chipTextActive: { color: theme.primaryText },
  errorText: { color: theme.danger, marginBottom: 10, fontWeight: '700' },
  primaryButton: { backgroundColor: theme.hero, borderRadius: 16, alignItems: 'center', paddingVertical: 16, marginTop: 8 },
  primaryButtonText: { color: theme.heroText, fontWeight: '900', fontSize: 16 },
  disabled: { opacity: 0.6 },
});

export default WorkoutEditScreen;
