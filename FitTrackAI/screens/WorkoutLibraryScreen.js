import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as apiService from '../services/apiService';
import { useLanguage } from '../services/LanguageContext';
import { useTheme } from '../services/ThemeContext';

const muscleOptions = ['All', 'Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core', 'Full Body'];
const equipmentOptions = ['All', 'Bodyweight', 'Dumbbells', 'Barbell', 'Machine', 'Cable'];

const WorkoutLibraryScreen = ({ navigation, route }) => {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const styles = createStyles(theme);
  const planId = route?.params?.planId;
  const [exercises, setExercises] = useState([]);
  const [source, setSource] = useState('loading');
  const [search, setSearch] = useState('');
  const [muscle, setMuscle] = useState('All');
  const [equipment, setEquipment] = useState('All');
  const [loading, setLoading] = useState(false);

  const filters = useMemo(() => ({
    search,
    muscle: muscle === 'All' ? '' : muscle,
    equipment: equipment === 'All' ? '' : equipment,
    limit: '50',
  }), [search, muscle, equipment]);

  const loadExercises = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiService.getExerciseLibrary(filters);
      setExercises(data.exercises || []);
      setSource(data.source || 'library');
    } catch (error) {
      console.warn('Failed to load exercise library:', error);
      setExercises([]);
      setSource('error');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timeout = setTimeout(loadExercises, 250);
    return () => clearTimeout(timeout);
  }, [loadExercises]);

  const renderChip = (label, selected, onPress) => (
    <TouchableOpacity key={label} onPress={onPress} style={[styles.chip, selected && styles.chipActive]}>
      <Text style={[styles.chipText, selected && styles.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );

  const handleExercisePress = (exercise) => {
    navigation.navigate('ExerciseDetail', { exercise });
  };

  const handleAddExercise = (exercise) => {
    navigation.navigate('CreateWorkout', { planId, selectedExercise: exercise });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>{t('library.eyebrow', 'Exercise library')}</Text>
        <Text style={styles.title}>{t('library.title', 'Build from real movements')}</Text>
        <Text style={styles.subtitle}>
          {t('library.source', 'Source: {source}', { source: source === 'wger' ? 'wger public API' : source === 'fallback' ? 'local fallback' : source })}
        </Text>
      </View>

      <TextInput
        style={styles.searchInput}
        placeholder={t('library.search', 'Search exercises')}
        placeholderTextColor={theme.muted}
        value={search}
        onChangeText={setSearch}
      />

      <Text style={styles.filterLabel}>{t('library.muscle', 'Muscle')}</Text>
      <FlatList
        horizontal
        data={muscleOptions}
        keyExtractor={(item) => item}
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => renderChip(item, muscle === item, () => setMuscle(item))}
        style={styles.chipList}
      />

      <Text style={styles.filterLabel}>{t('library.equipment', 'Equipment')}</Text>
      <FlatList
        horizontal
        data={equipmentOptions}
        keyExtractor={(item) => item}
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => renderChip(item, equipment === item, () => setEquipment(item))}
        style={styles.chipList}
      />

      {loading ? (
        <ActivityIndicator size="large" color={theme.primary} style={styles.loader} />
      ) : (
        <FlatList
          data={exercises}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={<Text style={styles.emptyText}>{t('library.empty', 'No exercises found for these filters.')}</Text>}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.exerciseCard}
              onPress={() => handleExercisePress(item)}
            >
              <View style={styles.exerciseHeader}>
                <Text style={styles.exerciseName}>{item.name}</Text>
                <Text style={styles.badge}>{item.equipment}</Text>
              </View>
              <Text style={styles.exerciseMeta}>{item.muscle} / {item.category}</Text>
              {item.description ? <Text numberOfLines={2} style={styles.description}>{item.description}</Text> : null}
              {planId ? (
                <TouchableOpacity style={styles.addButton} onPress={() => handleAddExercise(item)}>
                  <Text style={styles.addButtonText}>{t('library.addToWorkout', 'Add To Workout')}</Text>
                </TouchableOpacity>
              ) : null}
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
};

const createStyles = (theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
    paddingHorizontal: 18,
    paddingTop: 18,
  },
  header: {
    marginBottom: 16,
  },
  eyebrow: {
    color: theme.primary,
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  title: {
    color: theme.text,
    fontSize: 28,
    fontWeight: '800',
    marginTop: 4,
  },
  subtitle: {
    color: theme.muted,
    marginTop: 6,
  },
  searchInput: {
    backgroundColor: theme.input,
    color: theme.text,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderWidth: 1,
    borderColor: theme.border,
    marginBottom: 14,
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: theme.text,
    marginBottom: 8,
  },
  chipList: {
    flexGrow: 0,
    marginBottom: 14,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    marginRight: 8,
  },
  chipActive: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
  },
  chipText: {
    color: theme.text,
    fontWeight: '700',
  },
  chipTextActive: {
    color: theme.primaryText,
  },
  loader: {
    marginTop: 40,
  },
  listContent: {
    paddingBottom: 28,
  },
  exerciseCard: {
    backgroundColor: theme.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.border,
  },
  addButton: {
    backgroundColor: theme.primary,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 12,
  },
  addButtonText: {
    color: theme.primaryText,
    fontWeight: '900',
  },
  exerciseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  exerciseName: {
    flex: 1,
    color: theme.text,
    fontSize: 17,
    fontWeight: '800',
    textTransform: 'capitalize',
  },
  badge: {
    color: theme.primary,
    fontSize: 12,
    fontWeight: '800',
  },
  exerciseMeta: {
    color: theme.muted,
    marginTop: 6,
    fontWeight: '600',
  },
  description: {
    color: theme.muted,
    marginTop: 10,
    lineHeight: 19,
  },
  emptyText: {
    color: theme.muted,
    textAlign: 'center',
    marginTop: 40,
  },
});

export default WorkoutLibraryScreen;
