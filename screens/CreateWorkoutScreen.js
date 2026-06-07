import React from 'react';
import { View, Text, StyleSheet, TextInput, Button, Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../services/firebaseConfig';
import { useAuth } from '../services/AuthContext';

// Schema for workout creation
const workoutSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  durationMinutes: z.string().regex(/^\d+$/, 'Duration must be a number').transform(Number).refine(val => val > 0, 'Duration must be positive'),
  date: z.string().min(1, 'Date is required'), // Consider a date picker for better UX
  notes: z.string().optional(),
});

const CreateWorkoutScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { planId } = route.params; // Get planId from navigation params
  const { user } = useAuth();
  
  const { control, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: zodResolver(workoutSchema),
    defaultValues: {
      title: '',
      durationMinutes: '',
      date: new Date().toISOString().split('T')[0], // Default to today's date
      notes: '',
    },
  });

  const onSubmit = async (data) => {
    if (!user) {
      Alert.alert("Error", "You must be logged in to create a workout.");
      return;
    }
    try {
      await addDoc(collection(db, "workouts"), {
        trainingPlanId: planId,
        userId: user.uid,
        title: data.title,
        durationMinutes: data.durationMinutes,
        date: data.date,
        notes: data.notes,
        createdAt: serverTimestamp(),
      });
      Alert.alert("Success", "Workout created successfully!");
      reset(); // Clear form after submission
      navigation.goBack(); // Navigate back to the plan detail screen
    } catch (error) {
      Alert.alert("Error", error.message);
      console.error("Error creating workout: ", error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Add New Workout to Plan</Text>

      <Controller
        control={control}
        name="title"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={styles.input}
            placeholder="Workout Title"
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
          />
        )}
      />
      {errors.title && <Text style={styles.errorText}>{errors.title.message}</Text>}

      <Controller
        control={control}
        name="durationMinutes"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={styles.input}
            placeholder="Duration in minutes"
            onBlur={onBlur}
            onChangeText={onChange}
            value={String(value)} // Ensure value is string for TextInput
            keyboardType="numeric"
          />
        )}
      />
      {errors.durationMinutes && <Text style={styles.errorText}>{errors.durationMinutes.message}</Text>}

      <Controller
        control={control}
        name="date"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={styles.input}
            placeholder="Date (YYYY-MM-DD)"
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
          />
        )}
      />
      {errors.date && <Text style={styles.errorText}>{errors.date.message}</Text>}

      <Controller
        control={control}
        name="notes"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={styles.input}
            placeholder="Notes (optional)"
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
            multiline
          />
        )}
      />
      {errors.notes && <Text style={styles.errorText}>{errors.notes.message}</Text>}

      <Button title="Add Workout" onPress={handleSubmit(onSubmit)} />
    </View>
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
});

export default CreateWorkoutScreen;
