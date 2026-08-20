import React from 'react';
import { StyleSheet, Text, TextStyle, StyleProp } from 'react-native';
import { colors, fonts, fontSizes, radii, spacing } from '@/theme';

interface TagProps {
  label: string;
  color?: string;
  backgroundColor?: string;
  style?: StyleProp<TextStyle>;
}

export function Tag({ label, color, backgroundColor, style }: TagProps) {
  return (
    <Text
      style={[
        styles.tag,
        { color: color ?? colors.purple[200], backgroundColor: backgroundColor ?? colors.purple[900] },
        style,
      ]}
    >
      {label}
    </Text>
  );
}

const styles = StyleSheet.create({
  tag: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.xs,
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
    borderRadius: radii.sm,
    overflow: 'hidden',
    includeFontPadding: false,
    flexShrink: 1,
  },
});
