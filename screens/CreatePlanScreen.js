import React from 'react';
import { View, Text, StyleSheet, TextInput, Button, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../services/firebaseConfig';
import { useAuth } from '../services/AuthContext';

// Schema for training plan creation
const trainingPlanSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  goal: z.string().min(1, 'Goal is required'),
  difficulty: z.string().min(1, 'Difficulty is required'),
});

const CreatePlanScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { control, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: zodResolver(trainingPlanSchema),
    defaultValues: {
      title: '',
      goal: '',
      difficulty: '',
    },
  });

  const onSubmit = async (data) => {
    if (!user) {
      Alert.alert("Error", "You must be logged in to create a training plan.");
      return;
    }
    try {
      await addDoc(collection(db, "trainingPlans"), {
        userId: user.uid,
        title: data.title,
        goal: data.goal,
        difficulty: data.difficulty,
        createdAt: serverTimestamp(),
      });
      Alert.alert("Success", "Training plan created successfully!");
      reset(); // Clear form after submission
      navigation.goBack(); // Navigate back to the plan list
    } catch (error) {
      Alert.alert("Error", error.message);
      console.error("Error creating training plan: ", error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create New Training Plan</Text>

      <Controller
        control={control}
        name="title"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={styles.input}
            placeholder="Plan Title"
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
          />
        )}
      />
      {errors.title && <Text style={styles.errorText}>{errors.title.message}</Text>}

      <Controller
        control={control}
        name="goal"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={styles.input}
            placeholder="Goal (e.g., Muscle Gain, Weight Loss)"
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
          />
        )}
      />
      {errors.goal && <Text style={styles.errorText}>{errors.goal.message}</Text>}

      <Controller
        control={control}
        name="difficulty"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={styles.input}
            placeholder="Difficulty (e.g., Beginner, Intermediate)"
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
          />
        )}
      />
      {errors.difficulty && <Text style={styles.errorText}>{errors.difficulty.message}</Text>}

      <Button title="Create Plan" onPress={handleSubmit(onSubmit)} />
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

export default CreatePlanScreen;
