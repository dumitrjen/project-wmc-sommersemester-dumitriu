import React, { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import * as apiService from '../services/apiService';
import { useTheme } from '../services/ThemeContext';

const repGuides = {
  Strength: '3-6 reps with heavier loads and longer rest.',
  Hypertrophy: '8-12 reps with controlled tempo.',
  Endurance: '12-20 reps or timed intervals.',
};

const ExerciseDetailScreen = () => {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const navigation = useNavigation();
  const route = useRoute();
  const exercise = route.params?.exercise || {};
  const [performance, setPerformance] = useState(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      const load = async () => {
        if (!exercise.name) {
          setLoading(false);
          return;
        }

        setLoading(true);
        try {
          const data = await apiService.getExercisePerformance(exercise.name);
          setPerformance(data);
        } catch (error) {
          console.warn('Failed to load exercise performance:', error);
        } finally {
          setLoading(false);
        }
      };

      load();
    }, [exercise.name])
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>{exercise.muscle || 'Exercise'}</Text>
        <Text style={styles.title}>{exercise.name || 'Exercise'}</Text>
        <Text style={styles.subtitle}>{exercise.equipment || 'Any equipment'} / {exercise.difficulty || 'General'}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Performance</Text>
        {loading ? (
          <ActivityIndicator color={theme.primary} />
        ) : (
          <View style={styles.statsRow}>
            <Stat styles={styles} label="Best" value={`${performance?.bestWeightKg || 0} kg`} />
            <Stat styles={styles} label="Sets" value={performance?.totalSets || 0} />
            <Stat styles={styles} label="Volume" value={`${performance?.totalVolumeKg || 0} kg`} />
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Rep ranges</Text>
        {Object.entries(repGuides).map(([title, text]) => (
          <View key={title} style={styles.guideRow}>
            <Text style={styles.guideTitle}>{title}</Text>
            <Text style={styles.mutedText}>{text}</Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent sets</Text>
        {performance?.history?.length ? performance.history.slice(0, 8).map((set) => (
          <View key={set.id} style={styles.historyRow}>
            <View>
              <Text style={styles.historyTitle}>{set.workoutSession?.title || 'Workout'}</Text>
              <Text style={styles.mutedText}>{new Date(set.workoutSession?.completedAt).toLocaleDateString()}</Text>
            </View>
            <Text style={styles.historyValue}>{set.reps || '-'} x {set.weightKg || 0} kg</Text>
          </View>
        )) : (
          <Text style={styles.mutedText}>No logged sets yet. Start a workout to build history.</Text>
        )}
      </View>

      <TouchableOpacity style={styles.primaryButton} onPress={() => navigation.navigate('CreateWorkout', { selectedExercise: exercise })}>
        <Text style={styles.primaryButtonText}>Use In Workout</Text>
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
  hero: { backgroundColor: theme.hero, borderRadius: 22, padding: 20, marginBottom: 16 },
  eyebrow: { color: theme.primary, fontWeight: '900', fontSize: 12, textTransform: 'uppercase' },
  title: { color: theme.heroText, fontSize: 30, fontWeight: '900', marginTop: 8 },
  subtitle: { color: theme.muted, fontWeight: '800', marginTop: 6 },
  section: { backgroundColor: theme.surface, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: theme.border, marginBottom: 14 },
  sectionTitle: { color: theme.text, fontSize: 18, fontWeight: '900', marginBottom: 10 },
  statsRow: { flexDirection: 'row', gap: 10 },
  statCard: { flex: 1, backgroundColor: theme.surfaceAlt, borderRadius: 14, padding: 12 },
  statValue: { color: theme.text, fontSize: 18, fontWeight: '900' },
  statLabel: { color: theme.muted, fontWeight: '800', marginTop: 2 },
  guideRow: { marginBottom: 10 },
  guideTitle: { color: theme.text, fontWeight: '900', marginBottom: 3 },
  mutedText: { color: theme.muted, fontWeight: '700', lineHeight: 21 },
  historyRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: theme.border },
  historyTitle: { color: theme.text, fontWeight: '900' },
  historyValue: { color: theme.primary, fontWeight: '900' },
  primaryButton: { backgroundColor: theme.primary, borderRadius: 16, paddingVertical: 16, alignItems: 'center' },
  primaryButtonText: { color: theme.primaryText, fontWeight: '900' },
});

export default ExerciseDetailScreen;
