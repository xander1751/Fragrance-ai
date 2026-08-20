import React from 'react';
import { View, StyleSheet, Text, Image, TouchableOpacity, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Star } from 'lucide-react-native';
import { Fragrance } from '@/types/fragrance';
import { colors, fonts, fontSizes, radii, spacing, shadows } from '@/theme';

const { width: screenWidth } = Dimensions.get('window');
const cardWidth = (screenWidth - spacing[6] * 3) / 2;

interface FragranceCardProps {
  fragrance: Fragrance;
  matchScore?: number;
  onPress?: () => void;
}

export function FragranceCard({ fragrance, matchScore, onPress }: FragranceCardProps) {
  const bestPrice = fragrance.prices.reduce(
    (min, p) => (p.onSale && p.salePrice ? Math.min(min, p.salePrice) : Math.min(min, p.price)),
    Infinity
  );

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={styles.container}>
      <View style={styles.imageContainer}>
        {fragrance.imageUrl ? (
          <>
            <Image source={{ uri: fragrance.imageUrl }} style={styles.image} resizeMode="cover" />
            <LinearGradient
              colors={['transparent', 'rgba(10,10,15,0.7)']}
              style={styles.imageOverlay}
            />
          </>
        ) : (
          <LinearGradient
            colors={[colors.purple[900], colors.surface, colors.background]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.imageGradient}
          >
            <View style={styles.bottlePlaceholder}>
              <Text style={styles.bottleInitial}>{fragrance.brand.charAt(0)}</Text>
              <Text style={styles.bottleName}>{fragrance.name}</Text>
            </View>
          </LinearGradient>
        )}

        {matchScore !== undefined && (
          <View style={styles.matchBadge}>
            <LinearGradient
              colors={[colors.gold[400], colors.gold[600]]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.matchBadgeGradient}
            >
              <Text style={styles.matchText}>{matchScore}%</Text>
            </LinearGradient>
          </View>
        )}

        {fragrance.prices.some((p) => p.onSale) && (
          <View style={styles.saleBadge}>
            <Text style={styles.saleText}>SALE</Text>
          </View>
        )}
      </View>

      <View style={styles.info}>
        <Text style={styles.brand} numberOfLines={1}>
          {fragrance.brand}
        </Text>
        <Text style={styles.name} numberOfLines={1}>
          {fragrance.name}
        </Text>
        <View style={styles.bottomRow}>
          <View style={styles.ratingContainer}>
            <Star size={12} color={colors.gold[400]} fill={colors.gold[400]} />
            <Text style={styles.rating}>{fragrance.rating.toFixed(1)}</Text>
          </View>
          <Text style={styles.price}>£{bestPrice}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    width: cardWidth,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.md,
  },
  imageContainer: {
    height: 160,
    position: 'relative',
  },
  image: {
    flex: 1,
    width: '100%',
  },
  imageOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '50%',
  },
  imageGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottlePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottleInitial: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes['4xl'],
    color: colors.gold[400],
    marginBottom: spacing[1],
  },
  bottleName: {
    fontFamily: fonts.serif.regular,
    fontSize: fontSizes.sm,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  matchBadge: {
    position: 'absolute',
    top: spacing[2],
    right: spacing[2],
  },
  matchBadgeGradient: {
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
    borderRadius: radii.sm,
  },
  matchText: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.xs,
    color: colors.text.onGold,
  },
  saleBadge: {
    position: 'absolute',
    top: spacing[2],
    left: spacing[2],
    backgroundColor: colors.error,
    paddingHorizontal: spacing[2],
    paddingVertical: 2,
    borderRadius: radii.sm,
  },
  saleText: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes['2xs'],
    color: '#fff',
  },
  info: {
    padding: spacing[3],
  },
  brand: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes['2xs'],
    color: colors.text.tertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  name: {
    fontFamily: fonts.serif.semibold,
    fontSize: fontSizes.base,
    color: colors.text.primary,
    marginBottom: spacing[2],
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  rating: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.xs,
    color: colors.text.secondary,
  },
  price: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.sm,
    color: colors.gold[400],
  },
});
