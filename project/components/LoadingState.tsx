import React from 'react';
import { View, StyleSheet, ViewStyle, StyleProp, ActivityIndicator } from 'react-native';
import { colors } from '@/theme';

interface LoadingStateProps {
  message?: string;
  style?: StyleProp<ViewStyle>;
}

export function LoadingState({ message, style }: LoadingStateProps) {
  return (
    <View style={[styles.container, style]}>
      <ActivityIndicator size="large" color={colors.purple[400]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  gap: 16,
  minHeight: 200,
  width: '100%',
  },
});
