import React, { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import BodyHeatMap from '../components/BodyHeatMap';
import * as apiService from '../services/apiService';
import { getSessionAchievements, getSessionCoverage, getSessionLevel, getTrainingStreak } from '../services/trainingAnalytics';
import { useLanguage } from '../services/LanguageContext';
import { useTheme } from '../services/ThemeContext';

const ProgressScreen = () => {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const styles = createStyles(theme);
  const [sessions, setSessions] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      const load = async () => {
        setLoading(true);
        try {
          const [sessionData, summaryData] = await Promise.all([
            apiService.getWorkoutSessions({ limit: 100 }),
            apiService.getProgressSummary(),
          ]);
          setSessions(sessionData || []);
          setSummary(summaryData || null);
        } catch (error) {
          console.warn('Failed to load progress:', error);
        } finally {
          setLoading(false);
        }
      };

      load();
    }, [])
  );

  const progress = useMemo(() => {
    const coverage = getSessionCoverage(sessions);
    return {
      coverage,
      level: getSessionLevel(sessions),
      streak: getTrainingStreak(sessions),
      achievements: getSessionAchievements(sessions, coverage),
    };
  }, [sessions]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={theme.primary} size="large" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>{t('progress.eyebrow', 'Progress')}</Text>
        <Text style={styles.title}>{t('progress.title', 'Training dashboard')}</Text>
        <View style={styles.statsRow}>
          <Stat styles={styles} label={t('progress.level', 'Level')} value={progress.level.level} />
          <Stat styles={styles} label={t('progress.streak', 'Streak')} value={`${progress.streak}d`} />
          <Stat styles={styles} label={t('progress.volume', 'Volume')} value={`${summary?.totalVolumeKg || 0} kg`} />
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t('progress.athleteLevel', 'Athlete level')}</Text>
          <Text style={styles.primaryText}>{progress.level.xp} XP</Text>
        </View>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${progress.level.progress}%` }]} />
        </View>
        <Text style={styles.mutedText}>{t('progress.nextLevel', '{progress}% to Level {level}', { progress: progress.level.progress, level: progress.level.level + 1 })}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('progress.bodyBalance', 'Body balance')}</Text>
        <BodyHeatMap coverage={progress.coverage} theme={theme} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('progress.personalRecords', 'Personal records')}</Text>
        {summary?.prs?.length ? summary.prs.slice(0, 5).map((pr) => (
          <View key={`${pr.exerciseName}-${pr.weightKg}`} style={styles.prRow}>
            <View style={styles.prCopy}>
              <Text style={styles.prName}>{pr.exerciseName}</Text>
              <Text style={styles.mutedText}>{pr.reps || '-'} reps / {new Date(pr.date).toLocaleDateString()}</Text>
            </View>
            <Text style={styles.prValue}>{pr.weightKg} kg</Text>
          </View>
        )) : (
          <Text style={styles.mutedText}>{t('progress.noPrs', 'Log weighted sets to unlock PR tracking.')}</Text>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('progress.achievements', 'Achievements')}</Text>
        <View style={styles.achievementGrid}>
          {progress.achievements.map((achievement) => (
            <View key={achievement.title} style={[styles.achievementCard, achievement.unlocked && styles.achievementUnlocked]}>
              <Text style={[styles.achievementTitle, achievement.unlocked && styles.achievementTitleUnlocked]}>{achievement.title}</Text>
              <Text style={[styles.achievementText, achievement.unlocked && styles.achievementTextUnlocked]}>{achievement.description}</Text>
              <View style={[styles.track, styles.achievementTrack]}>
                <View style={[styles.fill, { width: `${achievement.progress}%` }, achievement.unlocked && styles.achievementFillUnlocked]} />
              </View>
            </View>
          ))}
        </View>
      </View>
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
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.background },
  hero: { backgroundColor: theme.hero, borderRadius: 22, padding: 20, marginBottom: 16 },
  eyebrow: { color: theme.primary, fontWeight: '900', fontSize: 12, textTransform: 'uppercase' },
  title: { color: theme.heroText, fontSize: 30, fontWeight: '900', marginTop: 8 },
  statsRow: { flexDirection: 'row', gap: 10, marginTop: 18 },
  statCard: { flex: 1, backgroundColor: theme.surfaceAlt, borderRadius: 14, padding: 12 },
  statValue: { color: theme.text, fontSize: 19, fontWeight: '900' },
  statLabel: { color: theme.muted, fontWeight: '800', marginTop: 2 },
  section: { backgroundColor: theme.surface, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: theme.border, marginBottom: 14 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { color: theme.text, fontSize: 18, fontWeight: '900', marginBottom: 10 },
  primaryText: { color: theme.primary, fontWeight: '900' },
  mutedText: { color: theme.muted, fontWeight: '700', lineHeight: 21 },
  track: { height: 10, backgroundColor: theme.surfaceAlt, borderRadius: 999, overflow: 'hidden', marginBottom: 9 },
  fill: { height: 10, backgroundColor: theme.primary, borderRadius: 999 },
  prRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: theme.border },
  prCopy: { flex: 1 },
  prName: { color: theme.text, fontWeight: '900' },
  prValue: { color: theme.primary, fontSize: 18, fontWeight: '900' },
  achievementGrid: { gap: 10 },
  achievementCard: { backgroundColor: theme.surfaceAlt, borderRadius: 14, padding: 13, borderWidth: 1, borderColor: theme.border },
  achievementUnlocked: { backgroundColor: theme.primary },
  achievementTitle: { color: theme.text, fontWeight: '900' },
  achievementTitleUnlocked: { color: theme.primaryText },
  achievementText: { color: theme.muted, marginTop: 5, fontWeight: '700' },
  achievementTextUnlocked: { color: theme.primaryText },
  achievementTrack: { marginTop: 10, marginBottom: 0, backgroundColor: theme.surface },
  achievementFillUnlocked: { backgroundColor: theme.hero },
});

export default ProgressScreen;
