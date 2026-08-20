import React from 'react';
import { View, StyleSheet, Text, StyleProp, ViewStyle } from 'react-native';
import { colors, fonts, fontSizes, radii, shadows } from '@/theme';

interface MatchScoreProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
  style?: StyleProp<ViewStyle>;
}

export function MatchScore({ score, size = 'md', style }: MatchScoreProps) {
  const dimensions = {
    sm: { circle: 44, font: fontSizes.base, label: fontSizes['2xs'] },
    md: { circle: 64, font: fontSizes.xl, label: fontSizes.xs },
    lg: { circle: 88, font: fontSizes['2xl'], label: fontSizes.sm },
  };
  const dim = dimensions[size];
  const scoreColor = score >= 90 ? colors.gold[400] : score >= 75 ? colors.purple[300] : colors.text.secondary;

  return (
    <View style={[styles.container, style]}>
      <View
        style={[
          styles.circle,
          { width: dim.circle, height: dim.circle, borderRadius: dim.circle / 2 },
          { borderColor: scoreColor },
        ]}
      >
        <Text style={[styles.score, { fontSize: dim.font, color: scoreColor }]}>{score}</Text>
        <Text style={[styles.percent, { fontSize: dim.label, color: scoreColor }]}>% Match</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    ...shadows.sm,
  },
  score: {
    fontFamily: fonts.sans.bold,
    fontWeight: '700',
  },
  percent: {
    fontFamily: fonts.sans.regular,
    marginTop: -2,
  },
});
