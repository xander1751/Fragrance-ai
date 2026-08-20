import React from 'react';
import { StyleSheet, Text, TextStyle, StyleProp } from 'react-native';
import { colors, fonts, fontSizes, lineHeights, letterSpacings } from '@/theme';

interface TypographyProps {
  children: React.ReactNode;
  variant?:
    | 'hero'
    | 'h1'
    | 'h2'
    | 'h3'
    | 'h4'
    | 'body'
    | 'bodySm'
    | 'caption'
    | 'label'
    | 'overline';
  color?: string;
  align?: 'auto' | 'left' | 'center' | 'right';
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
}

export function Typography({
  children,
  variant = 'body',
  color,
  align,
  style,
  numberOfLines,
}: TypographyProps) {
  const variantStyles = getVariantStyles(variant);
  const textColor = color ?? variantStyles.color;

  return (
    <Text
      style={[
        variantStyles,
        { color: textColor },
        align ? { textAlign: align } : null,
        style,
      ]}
      numberOfLines={numberOfLines}
    >
      {children}
    </Text>
  );
}

function getVariantStyles(variant: string): TextStyle {
  const base: TextStyle = {
    lineHeight: lineHeights.normal * fontSizes.base,
  letterSpacing: letterSpacings.normal,
  includeFontPadding: false,
  flexShrink: 1,
  flexWrap: 'wrap',
  overflow: 'hidden',
    display: 'flex',
  flexDirection: 'row',
    flex: 0,
    alignSelf: 'flex-start',
    width: '100%',
  };

  switch (variant) {
    case 'hero':
      return {
        ...base,
        fontFamily: fonts.serif.bold,
        fontSize: fontSizes['6xl'],
        lineHeight: fontSizes['6xl'] * lineHeights.tight,
        color: colors.text.primary,
        letterSpacing: letterSpacings.tight,
      };
    case 'h1':
      return {
        ...base,
        fontFamily: fonts.serif.bold,
        fontSize: fontSizes['4xl'],
        lineHeight: fontSizes['4xl'] * lineHeights.tight,
        color: colors.text.primary,
        letterSpacing: letterSpacings.tight,
      };
    case 'h2':
      return {
        ...base,
        fontFamily: fonts.serif.semibold,
        fontSize: fontSizes['3xl'],
        lineHeight: fontSizes['3xl'] * lineHeights.tight,
        color: colors.text.primary,
      };
    case 'h3':
      return {
        ...base,
        fontFamily: fonts.serif.semibold,
        fontSize: fontSizes['2xl'],
        lineHeight: fontSizes['2xl'] * lineHeights.snug,
        color: colors.text.primary,
      };
    case 'h4':
      return {
        ...base,
        fontFamily: fonts.sans.semibold,
        fontSize: fontSizes.lg,
        lineHeight: fontSizes.lg * lineHeights.snug,
        color: colors.text.primary,
      };
    case 'body':
      return {
        ...base,
        fontFamily: fonts.sans.regular,
        fontSize: fontSizes.base,
        color: colors.text.secondary,
      };
    case 'bodySm':
      return {
        ...base,
        fontFamily: fonts.sans.regular,
        fontSize: fontSizes.sm,
        color: colors.text.secondary,
      };
    case 'caption':
      return {
        ...base,
        fontFamily: fonts.sans.regular,
        fontSize: fontSizes.xs,
        color: colors.text.tertiary,
      };
    case 'label':
      return {
        ...base,
        fontFamily: fonts.sans.medium,
        fontSize: fontSizes.sm,
        color: colors.text.primary,
      };
    case 'overline':
      return {
        ...base,
        fontFamily: fonts.sans.semibold,
        fontSize: fontSizes['2xs'],
        color: colors.text.tertiary,
        textTransform: 'uppercase',
        letterSpacing: letterSpacings.wider,
      };
    default:
      return base;
  }
}
