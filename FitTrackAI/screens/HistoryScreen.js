import React, { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as apiService from '../services/apiService';
import { useLanguage } from '../services/LanguageContext';
import { useTheme } from '../services/ThemeContext';

const HistoryScreen = () => {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const styles = createStyles(theme);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      const load = async () => {
        setLoading(true);
        try {
          const data = await apiService.getWorkoutSessions({ limit: 75 });
          setSessions(data || []);
        } catch (error) {
          console.warn('Failed to load history:', error);
        } finally {
          setLoading(false);
        }
      };

      load();
    }, [])
  );

  const stats = useMemo(() => {
    const sets = sessions.reduce((sum, session) => sum + (session.loggedSets || []).filter((set) => set.completed !== false).length, 0);
    const volume = sessions.reduce((sum, session) => (
      sum + (session.loggedSets || []).reduce((setSum, set) => setSum + ((Number(set.reps) || 0) * (Number(set.weightKg) || 0)), 0)
    ), 0);
    return {
      sessions: sessions.length,
      sets,
      volume: Math.round(volume),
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
        <Text style={styles.eyebrow}>{t('history.eyebrow', 'History')}</Text>
        <Text style={styles.title}>{t('history.title', 'Completed workouts')}</Text>
        <View style={styles.statsRow}>
          <Stat styles={styles} label={t('history.sessions', 'Sessions')} value={stats.sessions} />
          <Stat styles={styles} label={t('history.sets', 'Sets')} value={stats.sets} />
          <Stat styles={styles} label={t('history.volume', 'Volume')} value={`${stats.volume} kg`} />
        </View>
      </View>

      {sessions.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>{t('history.emptyTitle', 'No completed sessions yet')}</Text>
          <Text style={styles.emptyText}>{t('history.emptyText', 'Open a planned workout and tap Start Workout to begin tracking sets.')}</Text>
        </View>
      ) : sessions.map((session) => {
        const sessionVolume = (session.loggedSets || []).reduce((sum, set) => (
          sum + ((Number(set.reps) || 0) * (Number(set.weightKg) || 0))
        ), 0);
        return (
          <View key={session.id} style={styles.sessionCard}>
            <View style={styles.sessionTop}>
              <View style={styles.sessionCopy}>
                <Text style={styles.sessionTitle}>{session.title}</Text>
                <Text style={styles.sessionMeta}>
                  {new Date(session.completedAt).toLocaleDateString()} / {session.durationMinutes} min
                </Text>
              </View>
              <Text style={styles.volumePill}>{Math.round(sessionVolume)} kg</Text>
            </View>
            {session.notes ? <Text style={styles.notes}>{session.notes}</Text> : null}
            <View style={styles.setPreview}>
              {(session.loggedSets || []).slice(0, 5).map((set) => (
                <Text key={set.id} style={styles.setLine}>
                  {set.exerciseName}: {set.reps || '-'} reps{set.weightKg ? ` / ${set.weightKg} kg` : ''}
                </Text>
              ))}
              {(session.loggedSets || []).length > 5 ? (
                <Text style={styles.moreText}>{t('history.moreSets', '+{count} more sets', { count: session.loggedSets.length - 5 })}</Text>
              ) : null}
            </View>
          </View>
        );
      })}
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
  emptyCard: { backgroundColor: theme.surface, borderRadius: 18, padding: 18, borderWidth: 1, borderColor: theme.border },
  emptyTitle: { color: theme.text, fontSize: 18, fontWeight: '900' },
  emptyText: { color: theme.muted, marginTop: 6, lineHeight: 21, fontWeight: '700' },
  sessionCard: { backgroundColor: theme.surface, borderRadius: 18, padding: 15, borderWidth: 1, borderColor: theme.border, marginBottom: 12 },
  sessionTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  sessionCopy: { flex: 1 },
  sessionTitle: { color: theme.text, fontSize: 17, fontWeight: '900' },
  sessionMeta: { color: theme.muted, marginTop: 4, fontWeight: '700' },
  volumePill: { color: theme.primaryText, backgroundColor: theme.primary, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6, overflow: 'hidden', fontWeight: '900', alignSelf: 'flex-start' },
  notes: { color: theme.text, marginTop: 10, fontWeight: '700' },
  setPreview: { marginTop: 10, gap: 4 },
  setLine: { color: theme.muted, fontWeight: '700' },
  moreText: { color: theme.primary, fontWeight: '900', marginTop: 2 },
});

export default HistoryScreen;
