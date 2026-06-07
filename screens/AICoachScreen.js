import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Button, ActivityIndicator, ScrollView, Alert } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
// Assuming a service for LLM interaction
import { generateWorkoutSuggestion } from '../services/llmService'; // This will be created next

// Schema for AI Coach input
const aiCoachSchema = z.object({
  goal: z.string().min(1, 'Goal is required'),
  time: z.string().regex(/^\d+$/, 'Time must be a number').transform(Number).refine(val => val > 0, 'Time must be positive'),
  level: z.string().min(1, 'Level is required'),
});

const AICoachScreen = () => {
  const [loading, setLoading] = useState(false);
  const [suggestion, setSuggestion] = useState('');

  const { control, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: zodResolver(aiCoachSchema),
    defaultValues: {
      goal: '',
      time: '',
      level: '',
    },
  });

  const onSubmit = async (data) => {
    setLoading(true);
    setSuggestion('');
    try {
      const response = await generateWorkoutSuggestion(data.goal, data.time, data.level);
      setSuggestion(response);
    } catch (error) {
      console.error("Error generating workout suggestion: ", error);
      Alert.alert("Error", "Failed to get workout suggestion. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>AI Coach: Workout Suggestions</Text>

      <Controller
        control={control}
        name="goal"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={styles.input}
            placeholder="Goal (e.g., Muscle Gain, Fat Loss)"
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
          />
        )}
      />
      {errors.goal && <Text style={styles.errorText}>{errors.goal.message}</Text>}

      <Controller
        control={control}
        name="time"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={styles.input}
            placeholder="Available Time (minutes)"
            onBlur={onBlur}
            onChangeText={onChange}
            value={String(value)}
            keyboardType="numeric"
          />
        )}
      />
      {errors.time && <Text style={styles.errorText}>{errors.time.message}</Text>}

      <Controller
        control={control}
        name="level"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={styles.input}
            placeholder="Fitness Level (e.g., Beginner, Advanced)"
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
          />
        )}
      />
      {errors.level && <Text style={styles.errorText}>{errors.level.message}</Text>}

      <Button title="Get Suggestion" onPress={handleSubmit(onSubmit)} disabled={loading} />

      {loading && <ActivityIndicator size="large" color="#0000ff" style={styles.activityIndicator} />}

      {suggestion ? (
        <View style={styles.suggestionBox}>
          <Text style={styles.suggestionTitle}>AI Workout Suggestion:</Text>
          <Text style={styles.suggestionText}>{suggestion}</Text>
        </View>
      ) : null}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f0f0f0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    width: '100%',
    padding: 15,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginBottom: 10,
    backgroundColor: '#fff',
    fontSize: 16,
  },
  errorText: {
    color: 'red',
    marginBottom: 10,
    alignSelf: 'flex-start',
    marginLeft: '5%',
  },
  activityIndicator: {
    marginVertical: 20,
  },
  suggestionBox: {
    backgroundColor: '#e0ffe0',
    padding: 15,
    borderRadius: 8,
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#aaffaa',
  },
  suggestionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  suggestionText: {
    fontSize: 16,
    lineHeight: 24,
  },
});

export default AICoachScreen;
