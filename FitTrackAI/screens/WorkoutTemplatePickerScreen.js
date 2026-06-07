import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { templates } from '../services/workoutTemplates';

const WorkoutTemplatePickerScreen = ({ navigation }) => {
  const [selectedTemplate, setSelectedTemplate] = useState(null);

  const handleSelectTemplate = (goalKey, templateData) => {
    setSelectedTemplate({ goal: goalKey, data: templateData });
  };

  const handleConfirm = () => {
    if (!selectedTemplate) {
      Alert.alert('No Selection', 'Please select a workout template first.');
      return;
    }
    navigation.navigate('MainTabs', {
      screen: 'AICoach',
      params: { selectedTemplate },
    });
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Choose Your Workout</Text>
      <Text style={styles.subtitle}>Select a template tailored to your goal</Text>

      <View style={styles.templatesGrid}>
        {Object.entries(templates).map(([goal, data]) => (
          <TouchableOpacity
            key={goal}
            onPress={() => handleSelectTemplate(goal, data)}
            style={[
              styles.templateCard,
              selectedTemplate?.goal === goal && styles.templateCardActive,
            ]}
          >
            <View style={styles.templateCardContent}>
              <Text style={styles.templateGoal}>{goal}</Text>
              <Text style={styles.templateDescription}>{data.description}</Text>
              <Text style={styles.templateCount}>
                {data.exercises.length} exercises
              </Text>
              {selectedTemplate?.goal === goal && (
                <Text style={styles.checkmark}>✓</Text>
              )}
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {selectedTemplate && (
        <View style={styles.previewBox}>
          <Text style={styles.previewTitle}>Preview: {selectedTemplate.goal}</Text>
          <Text style={styles.previewDesc}>{selectedTemplate.data.description}</Text>
          <Text style={styles.exercisesLabel}>Exercises:</Text>
          {selectedTemplate.data.exercises.map((ex, idx) => (
            <Text key={idx} style={styles.exerciseItem}>
              • {ex.name}
              {ex.reps ? ` - ${ex.reps} reps` : ''}
              {ex.sets ? ` x ${ex.sets} sets` : ''}
              {ex.durationSeconds ? ` - ${ex.durationSeconds}s` : ''}
            </Text>
          ))}
        </View>
      )}

      <TouchableOpacity
        onPress={handleConfirm}
        style={[styles.confirmBtn, !selectedTemplate && styles.confirmBtnDisabled]}
        disabled={!selectedTemplate}
      >
        <Text style={styles.confirmBtnText}>
          {selectedTemplate ? 'Continue to AI Coach' : 'Select a Template'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={styles.backBtn}
      >
        <Text style={styles.backBtnText}>Back</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  header: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 24,
    textAlign: 'center',
  },
  templatesGrid: {
    flexDirection: 'column',
    marginBottom: 24,
  },
  templateCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#ddd',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  templateCardActive: {
    borderColor: '#4caf50',
    backgroundColor: '#f0f9f0',
  },
  templateCardContent: {
    position: 'relative',
  },
  templateGoal: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 6,
  },
  templateDescription: {
    fontSize: 13,
    color: '#666',
    marginBottom: 8,
    lineHeight: 18,
  },
  templateCount: {
    fontSize: 12,
    color: '#999',
    fontWeight: '500',
  },
  checkmark: {
    position: 'absolute',
    right: 0,
    top: 0,
    fontSize: 24,
    color: '#4caf50',
    fontWeight: '700',
  },
  previewBox: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#4caf50',
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2e7d32',
    marginBottom: 8,
  },
  previewDesc: {
    fontSize: 13,
    color: '#555',
    marginBottom: 12,
    fontStyle: 'italic',
  },
  exercisesLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  exerciseItem: {
    fontSize: 12,
    color: '#666',
    marginBottom: 6,
    paddingLeft: 8,
  },
  confirmBtn: {
    backgroundColor: '#4caf50',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    marginBottom: 12,
  },
  confirmBtnDisabled: {
    backgroundColor: '#ccc',
  },
  confirmBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  backBtn: {
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  backBtnText: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default WorkoutTemplatePickerScreen;
