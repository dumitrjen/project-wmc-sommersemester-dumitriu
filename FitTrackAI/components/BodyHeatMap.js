import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

const zones = [
  { key: 'shoulders', label: 'Shoulders' },
  { key: 'chest', label: 'Chest' },
  { key: 'back', label: 'Back' },
  { key: 'arms', label: 'Arms' },
  { key: 'core', label: 'Core' },
  { key: 'legs', label: 'Legs' },
  { key: 'cardio', label: 'Cardio' },
];

const BodyHeatMap = ({ coverage = [], theme, compact = false }) => {
  const styles = createStyles(theme, compact);
  const coverageByKey = coverage.reduce((acc, item) => {
    acc[item.key] = item;
    return acc;
  }, {});

  const getIntensityStyle = (key) => {
    const count = coverageByKey[key]?.count || 0;
    if (count >= 3) return styles.hot;
    if (count >= 1) return styles.warm;
    return styles.cold;
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.figureCard}>
        <View style={styles.head} />
        <View style={styles.neck} />
        <View style={styles.body}>
          <View style={[styles.zone, styles.shoulders, getIntensityStyle('shoulders')]} />
          <View style={[styles.zone, styles.torso, styles.baseBody]} />
          <View style={[styles.zone, styles.chest, getIntensityStyle('chest')]} />
          <View style={[styles.zone, styles.back, getIntensityStyle('back')]} />
          <View style={[styles.zone, styles.core, getIntensityStyle('core')]} />
          <View style={[styles.zone, styles.leftArm, getIntensityStyle('arms')]} />
          <View style={[styles.zone, styles.rightArm, getIntensityStyle('arms')]} />
          <View style={[styles.zone, styles.leftLeg, getIntensityStyle('legs')]} />
          <View style={[styles.zone, styles.rightLeg, getIntensityStyle('legs')]} />
          <View style={[styles.zone, styles.cardio, getIntensityStyle('cardio')]} />
        </View>
      </View>

      <View style={styles.legend}>
        {zones.map((item) => {
          const count = coverageByKey[item.key]?.count || 0;
          return (
            <View key={item.key} style={styles.legendItem}>
              <View style={[styles.legendDot, getIntensityStyle(item.key)]} />
              <View style={styles.legendCopy}>
                <Text style={styles.legendLabel}>{item.label}</Text>
                <Text style={styles.legendMeta}>{count ? `${count} hit${count === 1 ? '' : 's'}` : 'Fresh'}</Text>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
};

const createStyles = (theme, compact) => StyleSheet.create({
  wrapper: {
    flexDirection: compact ? 'column' : 'row',
    gap: 14,
    alignItems: compact ? 'stretch' : 'center',
  },
  figureCard: {
    width: compact ? '100%' : 170,
    height: compact ? 245 : 260,
    borderRadius: 20,
    backgroundColor: theme.surfaceAlt,
    alignItems: 'center',
    paddingTop: 14,
  },
  head: {
    width: 42,
    height: 46,
    borderRadius: 23,
    backgroundColor: theme.border,
    borderWidth: 2,
    borderColor: theme.background,
  },
  neck: {
    width: 22,
    height: 12,
    borderRadius: 8,
    backgroundColor: theme.border,
    marginTop: -2,
  },
  body: {
    width: 145,
    height: 185,
    position: 'relative',
  },
  zone: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: theme.background,
  },
  cold: {
    backgroundColor: theme.surface,
  },
  warm: {
    backgroundColor: theme.primarySoft,
  },
  hot: {
    backgroundColor: theme.primary,
  },
  baseBody: {
    backgroundColor: theme.surface,
  },
  shoulders: {
    left: 29,
    top: 0,
    width: 87,
    height: 32,
    borderRadius: 20,
  },
  torso: {
    left: 43,
    top: 18,
    width: 59,
    height: 86,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
  },
  chest: {
    left: 50,
    top: 30,
    width: 45,
    height: 30,
    borderRadius: 15,
  },
  back: {
    left: 47,
    top: 58,
    width: 51,
    height: 26,
    borderRadius: 14,
  },
  core: {
    left: 53,
    top: 82,
    width: 39,
    height: 31,
    borderRadius: 14,
  },
  leftArm: {
    left: 18,
    top: 27,
    width: 24,
    height: 92,
    borderRadius: 16,
    transform: [{ rotate: '8deg' }],
  },
  rightArm: {
    right: 18,
    top: 27,
    width: 24,
    height: 92,
    borderRadius: 16,
    transform: [{ rotate: '-8deg' }],
  },
  leftLeg: {
    left: 47,
    top: 101,
    width: 28,
    height: 85,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 10,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    transform: [{ rotate: '2deg' }],
  },
  rightLeg: {
    right: 47,
    top: 101,
    width: 28,
    height: 85,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 18,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    transform: [{ rotate: '-2deg' }],
  },
  cardio: {
    left: 66,
    top: 42,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
  },
  legend: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  legendItem: {
    width: compact ? '48%' : '46%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.surface,
    borderRadius: 12,
    padding: 9,
    borderWidth: 1,
    borderColor: theme.border,
  },
  legendDot: {
    width: 13,
    height: 13,
    borderRadius: 7,
    marginRight: 8,
  },
  legendCopy: {
    flex: 1,
  },
  legendLabel: {
    color: theme.text,
    fontSize: 12,
    fontWeight: '900',
  },
  legendMeta: {
    color: theme.muted,
    fontSize: 11,
    fontWeight: '700',
    marginTop: 2,
  },
});

export default BodyHeatMap;
