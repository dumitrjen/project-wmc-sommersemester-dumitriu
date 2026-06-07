import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import * as apiService from '../services/apiService';
import { useTheme } from '../services/ThemeContext';

const goals = ['Muscle Gain', 'Fat Loss', 'Strength', 'Endurance'];
const difficulties = ['Beginner', 'Intermediate', 'Advanced'];
const templates = [
  { title: 'Push Pull Legs', goal: 'Muscle Gain', difficulty: 'Intermediate', days: '3-6 days' },
  { title: 'Strength Base', goal: 'Strength', difficulty: 'Advanced', days: '4 days' },
  { title: 'Lean Conditioning', goal: 'Fat Loss', difficulty: 'Beginner', days: '3 days' },
  { title: 'Engine Builder', goal: 'Endurance', difficulty: 'Intermediate', days: '4 days' },
];

const CreatePlanScreen = () => {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const navigation = useNavigation();
  const [title, setTitle] = useState('');
  const [goal, setGoal] = useState('Muscle Gain');
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [saving, setSaving] = useState(false);

  const generatedTitle = useMemo(() => title.trim() || `${goal} ${difficulty} Plan`, [title, goal, difficulty]);

  const createPlan = async () => {
    setSaving(true);
    try {
      await apiService.createTrainingPlan({
        title: generatedTitle,
        goal,
        difficulty,
      });
      Alert.alert('Created', 'Training plan created successfully.');
      navigation.goBack();
    } catch (error) {
      console.error('Error creating training plan:', error);
      Alert.alert('Error', error.message || 'Failed to create training plan.');
    } finally {
      setSaving(false);
    }
  };

  const applyTemplate = (template) => {
    setTitle(template.title);
    setGoal(template.goal);
    setDifficulty(template.difficulty);
  };

  const renderChip = (label, selected, onPress) => (
    <TouchableOpacity key={label} onPress={onPress} style={[styles.chip, selected && styles.chipActive]}>
      <Text style={[styles.chipText, selected && styles.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.eyebrow}>New program</Text>
      <Text style={styles.title}>Build the plan shell first.</Text>

      <View style={styles.previewCard}>
        <Text style={styles.previewLabel}>Preview</Text>
        <Text style={styles.previewTitle}>{generatedTitle}</Text>
        <Text style={styles.previewMeta}>{goal} / {difficulty}</Text>
      </View>

      <Text style={styles.label}>Plan name</Text>
      <TextInput
        style={styles.input}
        value={title}
        onChangeText={setTitle}
        placeholder={generatedTitle}
        placeholderTextColor={theme.muted}
      />

      <Text style={styles.label}>Goal</Text>
      <View style={styles.chipRow}>
        {goals.map((item) => renderChip(item, goal === item, () => setGoal(item)))}
      </View>

      <Text style={styles.label}>Difficulty</Text>
      <View style={styles.chipRow}>
        {difficulties.map((item) => renderChip(item, difficulty === item, () => setDifficulty(item)))}
      </View>

      <Text style={styles.sectionTitle}>Starter templates</Text>
      {templates.map((template) => (
        <TouchableOpacity key={template.title} style={styles.templateCard} onPress={() => applyTemplate(template)}>
          <View>
            <Text style={styles.templateTitle}>{template.title}</Text>
            <Text style={styles.templateMeta}>{template.goal} / {template.difficulty} / {template.days}</Text>
          </View>
          <Text style={styles.templateAction}>Use</Text>
        </TouchableOpacity>
      ))}

      <TouchableOpacity style={[styles.saveButton, saving && styles.saveButtonDisabled]} onPress={createPlan} disabled={saving}>
        <Text style={styles.saveText}>{saving ? 'Creating...' : 'Create Plan'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const createStyles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  content: { padding: 20, paddingBottom: 36 },
  eyebrow: { color: theme.primary, fontSize: 13, fontWeight: '900', textTransform: 'uppercase' },
  title: { color: theme.text, fontSize: 30, fontWeight: '900', marginTop: 6, marginBottom: 18 },
  previewCard: {
    backgroundColor: theme.hero,
    borderRadius: 22,
    padding: 20,
    marginBottom: 18,
  },
  previewLabel: { color: theme.primary, fontWeight: '900', textTransform: 'uppercase', fontSize: 12 },
  previewTitle: { color: theme.heroText, fontSize: 27, fontWeight: '900', marginTop: 8 },
  previewMeta: { color: theme.muted, fontWeight: '800', marginTop: 8 },
  label: { color: theme.text, fontWeight: '900', marginTop: 12, marginBottom: 8 },
  input: {
    backgroundColor: theme.input,
    color: theme.text,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderWidth: 1,
    borderColor: theme.border,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 6,
  },
  chipActive: { backgroundColor: theme.primary, borderColor: theme.primary },
  chipText: { color: theme.text, fontWeight: '800' },
  chipTextActive: { color: theme.primaryText },
  sectionTitle: { color: theme.text, fontSize: 18, fontWeight: '900', marginTop: 22, marginBottom: 10 },
  templateCard: {
    backgroundColor: theme.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 15,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  templateTitle: { color: theme.text, fontWeight: '900', fontSize: 16 },
  templateMeta: { color: theme.muted, marginTop: 5, fontWeight: '700' },
  templateAction: { color: theme.primary, fontWeight: '900' },
  saveButton: { backgroundColor: theme.hero, borderRadius: 16, alignItems: 'center', paddingVertical: 16, marginTop: 16 },
  saveButtonDisabled: { opacity: 0.6 },
  saveText: { color: theme.heroText, fontWeight: '900', fontSize: 16 },
});

export default CreatePlanScreen;
