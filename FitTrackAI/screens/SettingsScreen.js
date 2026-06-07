import React, { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../services/ThemeContext';
import { useLanguage } from '../services/LanguageContext';

export const COACH_PREFS_KEY = 'fittrackCoachPreferences';

const equipmentOptions = ['Bodyweight', 'Dumbbells', 'Barbell', 'Machine', 'Cable', 'Kettlebell'];
const levelOptions = ['Beginner', 'Intermediate', 'Advanced'];
const dayOptions = [2, 3, 4, 5, 6];
const durationOptions = [30, 45, 60, 75];
const weeklyTargetOptions = [2, 3, 4, 5, 6];
const unitOptions = ['kg', 'lb'];

const defaultPrefs = {
  equipment: ['Bodyweight', 'Dumbbells'],
  favoriteExercises: '',
  routineDays: 3,
  level: 'Intermediate',
  defaultDuration: 45,
  weeklyTarget: 4,
  unit: 'kg',
};

const SettingsScreen = () => {
  const { theme, themeMode, setThemeMode } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const [prefs, setPrefs] = useState(defaultPrefs);

  useEffect(() => {
    const loadPrefs = async () => {
      try {
        const storedPrefs = await AsyncStorage.getItem(COACH_PREFS_KEY);
        if (storedPrefs) {
          setPrefs({ ...defaultPrefs, ...JSON.parse(storedPrefs) });
        }
      } catch (error) {
        console.warn('Failed to load coach preferences:', error);
      }
    };

    loadPrefs();
  }, []);

  const updatePrefs = async (nextPrefs) => {
    setPrefs(nextPrefs);
    await AsyncStorage.setItem(COACH_PREFS_KEY, JSON.stringify(nextPrefs));
  };

  const toggleEquipment = async (equipment) => {
    const hasEquipment = prefs.equipment.includes(equipment);
    const nextEquipment = hasEquipment
      ? prefs.equipment.filter((item) => item !== equipment)
      : [...prefs.equipment, equipment];

    await updatePrefs({ ...prefs, equipment: nextEquipment });
  };

  const saveFavoriteExercises = async (value) => {
    await updatePrefs({ ...prefs, favoriteExercises: value });
  };

  const styles = createStyles(theme);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.eyebrow}>{t('settings.eyebrow', 'Settings')}</Text>
      <Text style={styles.title}>{t('settings.title', 'App defaults and coach profile.')}</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('settings.theme', 'Theme')}</Text>
        <View style={styles.segment}>
          {['light', 'dark'].map((mode) => (
            <TouchableOpacity
              key={mode}
              onPress={() => setThemeMode(mode)}
              style={[styles.segmentButton, themeMode === mode && styles.segmentButtonActive]}
            >
              <Text style={[styles.segmentText, themeMode === mode && styles.segmentTextActive]}>
                {mode === 'light' ? t('settings.light', 'Light') : t('settings.dark', 'Dark')}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('settings.language', 'Language')}</Text>
        <View style={styles.segment}>
          {[
            ['en', 'English'],
            ['de', 'Deutsch'],
          ].map(([code, label]) => (
            <TouchableOpacity
              key={code}
              onPress={() => setLanguage(code)}
              style={[styles.segmentButton, language === code && styles.segmentButtonActive]}
            >
              <Text style={[styles.segmentText, language === code && styles.segmentTextActive]}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('settings.coachEquipment', 'Coach equipment profile')}</Text>
        <View style={styles.chipRow}>
          {equipmentOptions.map((equipment) => {
            const selected = prefs.equipment.includes(equipment);
            return (
              <TouchableOpacity
                key={equipment}
                onPress={() => toggleEquipment(equipment)}
                style={[styles.chip, selected && styles.chipActive]}
              >
                <Text style={[styles.chipText, selected && styles.chipTextActive]}>{equipment}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('settings.defaultLevel', 'Default coach level')}</Text>
        <View style={styles.chipRow}>
          {levelOptions.map((level) => {
            const selected = prefs.level === level;
            return (
              <TouchableOpacity
                key={level}
                onPress={() => updatePrefs({ ...prefs, level })}
                style={[styles.chip, selected && styles.chipActive]}
              >
                <Text style={[styles.chipText, selected && styles.chipTextActive]}>{level}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('settings.routineLength', 'Default routine length')}</Text>
        <View style={styles.chipRow}>
          {dayOptions.map((routineDays) => {
            const selected = prefs.routineDays === routineDays;
            return (
              <TouchableOpacity
                key={routineDays}
                onPress={() => updatePrefs({ ...prefs, routineDays })}
                style={[styles.chip, selected && styles.chipActive]}
              >
                <Text style={[styles.chipText, selected && styles.chipTextActive]}>{routineDays} days</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('settings.workoutDuration', 'Default workout duration')}</Text>
        <View style={styles.chipRow}>
          {durationOptions.map((defaultDuration) => {
            const selected = prefs.defaultDuration === defaultDuration;
            return (
              <TouchableOpacity
                key={defaultDuration}
                onPress={() => updatePrefs({ ...prefs, defaultDuration })}
                style={[styles.chip, selected && styles.chipActive]}
              >
                <Text style={[styles.chipText, selected && styles.chipTextActive]}>{defaultDuration} min</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('settings.weeklyTarget', 'Weekly target')}</Text>
        <View style={styles.chipRow}>
          {weeklyTargetOptions.map((weeklyTarget) => {
            const selected = prefs.weeklyTarget === weeklyTarget;
            return (
              <TouchableOpacity
                key={weeklyTarget}
                onPress={() => updatePrefs({ ...prefs, weeklyTarget })}
                style={[styles.chip, selected && styles.chipActive]}
              >
                <Text style={[styles.chipText, selected && styles.chipTextActive]}>{weeklyTarget} workouts</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('settings.units', 'Units')}</Text>
        <View style={styles.segment}>
          {unitOptions.map((unit) => (
            <TouchableOpacity
              key={unit}
              onPress={() => updatePrefs({ ...prefs, unit })}
              style={[styles.segmentButton, prefs.unit === unit && styles.segmentButtonActive]}
            >
              <Text style={[styles.segmentText, prefs.unit === unit && styles.segmentTextActive]}>{unit.toUpperCase()}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('settings.exerciseBias', 'Coach exercise bias')}</Text>
        <TextInput
          style={styles.textArea}
          value={prefs.favoriteExercises}
          onChangeText={(value) => setPrefs({ ...prefs, favoriteExercises: value })}
          onEndEditing={() => saveFavoriteExercises(prefs.favoriteExercises)}
          placeholder="Bench press, lat pulldown, leg press..."
          placeholderTextColor={theme.muted}
          multiline
        />
      </View>

      <TouchableOpacity
        style={styles.saveButton}
        onPress={() => {
          updatePrefs(prefs);
          Alert.alert(t('common.saved', 'Saved'), t('settings.saved', 'Coach preferences updated.'));
        }}
      >
        <Text style={styles.saveText}>{t('settings.save', 'Save Preferences')}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const createStyles = (theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  content: {
    padding: 20,
    paddingBottom: 36,
  },
  eyebrow: {
    color: theme.primary,
    fontSize: 13,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  title: {
    color: theme.text,
    fontSize: 30,
    fontWeight: '900',
    marginTop: 6,
    marginBottom: 20,
  },
  section: {
    backgroundColor: theme.surface,
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: theme.border,
  },
  sectionTitle: {
    color: theme.text,
    fontSize: 16,
    fontWeight: '900',
    marginBottom: 12,
  },
  segment: {
    flexDirection: 'row',
    backgroundColor: theme.surfaceAlt,
    borderRadius: 14,
    padding: 4,
  },
  segmentButton: {
    flex: 1,
    alignItems: 'center',
    borderRadius: 12,
    paddingVertical: 10,
  },
  segmentButtonActive: {
    backgroundColor: theme.primary,
  },
  segmentText: {
    color: theme.muted,
    fontWeight: '900',
  },
  segmentTextActive: {
    color: theme.primaryText,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: theme.surfaceAlt,
    borderWidth: 1,
    borderColor: theme.border,
  },
  chipActive: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
  },
  chipText: {
    color: theme.text,
    fontWeight: '800',
  },
  chipTextActive: {
    color: theme.primaryText,
  },
  textArea: {
    minHeight: 96,
    borderRadius: 14,
    backgroundColor: theme.input,
    color: theme.text,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 14,
    textAlignVertical: 'top',
  },
  saveButton: {
    backgroundColor: theme.hero,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  saveText: {
    color: theme.heroText,
    fontWeight: '900',
  },
});

export default SettingsScreen;
