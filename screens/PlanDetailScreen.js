import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Alert, Button, TouchableOpacity, FlatList } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { doc, onSnapshot, deleteDoc, updateDoc, collection, query, where, orderBy } from 'firebase/firestore';
import { db } from '../services/firebaseConfig';
import { useAuth } from '../services/AuthContext';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { TextInput } from 'react-native-gesture-handler';

// Schema for training plan editing
const trainingPlanEditSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  goal: z.string().min(1, 'Goal is required'),
  difficulty: z.string().min(1, 'Difficulty is required'),
});

const PlanDetailScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { planId } = route.params;
  const { user } = useAuth();
  const [plan, setPlan] = useState(null);
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  const { control, handleSubmit, formState: { errors }, reset, setValue } = useForm({
    resolver: zodResolver(trainingPlanEditSchema),
    defaultValues: {
      title: '',
      goal: '',
      difficulty: '',
    },
  });

  useEffect(() => {
    if (!user || !planId) {
      setLoading(false);
      return;
    }

    // Fetch Training Plan
    const planDocRef = doc(db, "trainingPlans", planId);
    const unsubscribePlan = onSnapshot(planDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setPlan({ id: docSnap.id, ...data });
        setValue('title', data.title);
        setValue('goal', data.goal);
        setValue('difficulty', data.difficulty);
      } else {
        Alert.alert("Error", "Training plan not found.");
        navigation.goBack();
      }
      setLoading(false);
    }, (error) => {
      console.error("Error fetching training plan: ", error);
      Alert.alert("Error", "Failed to load training plan.");
      navigation.goBack();
      setLoading(false);
    });

    // Fetch Workouts for this Plan
    const workoutsQuery = query(
      collection(db, "workouts"),
      where("trainingPlanId", "==", planId),
      where("userId", "==", user.uid),
      orderBy("date", "desc")
    );

    const unsubscribeWorkouts = onSnapshot(workoutsQuery, (snapshot) => {
      const fetchedWorkouts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setWorkouts(fetchedWorkouts);
    }, (error) => {
      console.error("Error fetching workouts: ", error);
    });

    return () => {
      unsubscribePlan();
      unsubscribeWorkouts();
    };
  }, [user, planId]);

  const handleDeletePlan = () => {
    Alert.alert(
      "Delete Plan",
      "Are you sure you want to delete this training plan? This cannot be undone.",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Delete",
          onPress: async () => {
            if (!user || !plan) return;
            try {
              const planRef = doc(db, "trainingPlans", plan.id);
              await deleteDoc(planRef);
              Alert.alert("Success", "Training plan deleted successfully!");
              navigation.goBack();
            } catch (error) {
              Alert.alert("Error", error.message);
              console.error("Error deleting training plan: ", error);
            }
          },
          style: "destructive"
        }
      ]
    );
  };

  const handleDeleteWorkout = (workoutId) => {
    Alert.alert(
      "Delete Workout",
      "Are you sure you want to delete this workout? This cannot be undone.",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Delete",
          onPress: async () => {
            if (!user) return;
            try {
              const workoutRef = doc(db, "workouts", workoutId);
              await deleteDoc(workoutRef);
              Alert.alert("Success", "Workout deleted successfully!");
            } catch (error) {
              Alert.alert("Error", error.message);
              console.error("Error deleting workout: ", error);
            }
          },
          style: "destructive"
        }
      ]
    );
  };

  const handleUpdatePlan = async (data) => {
    if (!user || !plan) return;
    try {
      const planRef = doc(db, "trainingPlans", plan.id);
      await updateDoc(planRef, {
        title: data.title,
        goal: data.goal,
        difficulty: data.difficulty,
      });
      Alert.alert("Success", "Training plan updated successfully!");
      setIsEditing(false); // Exit edit mode
    } catch (error) {
      Alert.alert("Error", error.message);
      console.error("Error updating training plan: ", error);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  if (!plan) {
    return (
      <View style={styles.centered}>
        <Text>No plan data available.</Text>
      </View>
    );
  );
  }

  return (
    <View style={styles.container}>
      {isEditing ? (
        <View>
          <Text style={styles.title}>Edit Training Plan</Text>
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

          <Button title="Save Changes" onPress={handleSubmit(handleUpdatePlan)} />
          <Button title="Cancel" onPress={() => setIsEditing(false)} color="gray" />
        </View>
      ) : (
        <View>
          <Text style={styles.title}>{plan.title}</Text>
          <Text style={styles.detailText}>Goal: {plan.goal}</Text>
          <Text style={styles.detailText}>Difficulty: {plan.difficulty}</Text>
          {plan.createdAt && (
            <Text style={styles.detailText}>Created: {new Date(plan.createdAt.toDate()).toLocaleDateString()}</Text>
          )}

          <TouchableOpacity style={styles.button} onPress={() => setIsEditing(true)}>
            <Text style={styles.buttonText}>Edit Plan</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.button, styles.deleteButton]} onPress={handleDeletePlan}>
            <Text style={styles.buttonText}>Delete Plan</Text>
          </TouchableOpacity>

          <View style={styles.workoutSection}>
            <Text style={styles.subtitle}>Workouts:</Text>
            <Button title="Add Workout" onPress={() => navigation.navigate('CreateWorkout', { planId: plan.id })} />
            {workouts.length === 0 ? (
              <Text style={styles.noWorkoutsText}>No workouts added yet.</Text>
            ) : (
              <FlatList
                data={workouts}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <View style={styles.workoutItem}>
                    <View>
                      <Text style={styles.workoutTitle}>{item.title}</Text>
                      <Text style={styles.workoutDetails}>Duration: {item.durationMinutes} mins</Text>
                      <Text style={styles.workoutDetails}>Date: {item.date}</Text>
                      {item.notes && <Text style={styles.workoutDetails}>Notes: {item.notes}</Text>}
                    </View>
                    <TouchableOpacity onPress={() => handleDeleteWorkout(item.id)} style={styles.deleteWorkoutButton}>
                      <Text style={styles.deleteWorkoutButtonText}>Delete</Text>
                    </TouchableOpacity>
                  </View>
                )}
              />
            )}
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f0f0f0',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
  },
  detailText: {
    fontSize: 18,
    marginBottom: 10,
  },
  button: {
    backgroundColor: '#007bff',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  deleteButton: {
    backgroundColor: 'red',
    marginTop: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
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
  workoutSection: {
    marginTop: 30,
    borderTopWidth: 1,
    borderTopColor: '#ccc',
    paddingTop: 20,
  },
  workoutItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,
  },
  workoutTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  workoutDetails: {
    fontSize: 14,
    color: '#555',
  },
  deleteWorkoutButton: {
    backgroundColor: 'red',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 5,
  },
  deleteWorkoutButtonText: {
    color: '#fff',
    fontSize: 14,
  },
  noWorkoutsText: {
    textAlign: 'center',
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
});

export default PlanDetailScreen;
