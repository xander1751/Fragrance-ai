import React, { useMemo, useState } from 'react';
import { View, StyleSheet, Text, ScrollView, TouchableOpacity, Alert, Share, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import {
  ArrowLeft,
  Star,
  Plus,
  Check,
  Heart,
  Share2,
  Clock,
  Wind,
  Sun,
  Moon,
  Calendar,
  Sparkles,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react-native';
import { useApp } from '@/store/AppContext';
import { GlassCard } from '@/components/GlassCard';
import { MatchScore } from '@/components/MatchScore';
import { Tag } from '@/components/Tag';
import { FragranceCard } from '@/components/FragranceCard';
import { colors, fonts, fontSizes, radii, spacing, shadows } from '@/theme';
import { calculateMatchScore, getRecommendations } from '@/utils/recommendationEngine';
import { getSimulatedWeather } from '@/utils/weatherService';

export default function FragranceDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    fragrances,
    profile,
    collection,
    addToCollection,
    removeFromCollection,
    isInCollection,
    toggleWishlist,
    isInWishlist,
    ratings,
    rateFragrance,
  } = useApp();

  const fragrance = fragrances.find((f) => f.id === id);
  const [selectedRating, setSelectedRating] = useState(ratings[id || ''] || 0);

  const weather = useMemo(() => getSimulatedWeather(), []);
  const matchResult = useMemo(() => {
    if (!fragrance) return null;
    const ownedIds = collection.map((c) => c.fragranceId);
    return calculateMatchScore(fragrance, profile, collection, weather, ownedIds);
  }, [fragrance, profile, collection, weather]);

  if (!fragrance) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>Fragrance not found</Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backLink}>Go back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const inCollection = isInCollection(fragrance.id);
  const inWishlist = isInWishlist(fragrance.id);
  const bestPrice = fragrance.prices.reduce(
    (min, p) => (p.onSale && p.salePrice ? Math.min(min, p.salePrice) : Math.min(min, p.price)),
    Infinity
  );

  const handleAddToCollection = () => {
    if (inCollection) {
      removeFromCollection(fragrance.id);
    } else {
      addToCollection({
        fragranceId: fragrance.id,
        dateAcquired: new Date().toISOString(),
        personalRating: selectedRating,
        notes: '',
        fullBottle: true,
      });
      Alert.alert('Added', `${fragrance.name} has been added to your collection.`);
    }
  };

  const handleRate = (rating: number) => {
    setSelectedRating(rating);
    rateFragrance(fragrance.id, rating);
  };

  const handleShare = async () => {
    try {
      await Share.share({ message: `${fragrance.name} by ${fragrance.brand} — found on Fragrance AI` });
    } catch {}
  };

  const similarFragrances = fragrance.similarFragranceIds
    .map((sid) => fragrances.find((f) => f.id === sid))
    .filter((f): f is NonNullable<typeof f> => f !== null);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Top bar */}
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.iconButton} onPress={() => router.back()} activeOpacity={0.7}>
            <ArrowLeft size={22} color={colors.text.primary} />
          </TouchableOpacity>
          <View style={styles.topBarRight}>
            <TouchableOpacity style={styles.iconButton} onPress={handleShare} activeOpacity={0.7}>
              <Share2 size={20} color={colors.text.secondary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconButton} onPress={() => toggleWishlist(fragrance.id)} activeOpacity={0.7}>
              <Heart size={20} color={inWishlist ? colors.error : colors.text.secondary} fill={inWishlist ? colors.error : 'transparent'} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Hero */}
        <View style={styles.hero}>
          {fragrance.imageUrl ? (
            <View style={styles.heroImageContainer}>
              <Image source={{ uri: fragrance.imageUrl }} style={styles.heroImage} resizeMode="cover" />
              <LinearGradient
                colors={['rgba(10,10,15,0.3)', 'rgba(10,10,15,0.85)']}
                style={styles.heroImageOverlay}
              >
                <Text style={styles.heroBrand}>{fragrance.brand}</Text>
                <Text style={styles.heroName}>{fragrance.name}</Text>
                <View style={styles.heroMeta}>
                  <View style={styles.heroRatingRow}>
                    <Star size={16} color={colors.gold[400]} fill={colors.gold[400]} />
                    <Text style={styles.heroRating}>{fragrance.rating.toFixed(1)}</Text>
                    <Text style={styles.heroReviewCount}>({fragrance.reviewCount.toLocaleString()})</Text>
                  </View>
                  <Text style={styles.heroType}>{fragrance.type}</Text>
                </View>
                <View style={styles.heroTags}>
                  {fragrance.accords.slice(0, 5).map((accord) => (
                    <Tag key={accord} label={accord} />
                  ))}
                </View>
              </LinearGradient>
            </View>
          ) : (
            <LinearGradient
              colors={[colors.purple[900], colors.surface, colors.background]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.heroGradient}
            >
              <Text style={styles.heroBrand}>{fragrance.brand}</Text>
              <Text style={styles.heroName}>{fragrance.name}</Text>
              <View style={styles.heroMeta}>
                <View style={styles.heroRatingRow}>
                  <Star size={16} color={colors.gold[400]} fill={colors.gold[400]} />
                  <Text style={styles.heroRating}>{fragrance.rating.toFixed(1)}</Text>
                  <Text style={styles.heroReviewCount}>({fragrance.reviewCount.toLocaleString()})</Text>
                </View>
                <Text style={styles.heroType}>{fragrance.type}</Text>
              </View>
              <View style={styles.heroTags}>
                {fragrance.accords.slice(0, 5).map((accord) => (
                  <Tag key={accord} label={accord} />
                ))}
              </View>
            </LinearGradient>
          )}
        </View>

        {/* Match score */}
        {matchResult && !inCollection && (
          <GlassCard style={styles.matchCard} gradient>
            <View style={styles.matchHeader}>
              <Sparkles size={18} color={colors.gold[400]} />
              <Text style={styles.matchTitle}>Why Xander thinks you'll like it</Text>
            </View>
            <View style={styles.matchContent}>
              <MatchScore score={matchResult.score} size="lg" />
              <View style={styles.matchReasons}>
                {matchResult.reasons.map((reason, i) => (
                  <View key={i} style={styles.matchReasonRow}>
                    <View style={styles.matchReasonDot} />
                    <Text style={styles.matchReasonText}>{reason}</Text>
                  </View>
                ))}
              </View>
            </View>
          </GlassCard>
        )}

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <Text style={styles.description}>{fragrance.description}</Text>
        </View>

        {/* Notes pyramid */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Fragrance Notes</Text>
          <GlassCard style={styles.notesCard}>
            <NoteRow label="Top" notes={fragrance.topNotes} color={colors.gold[400]} />
            <View style={styles.noteDivider} />
            <NoteRow label="Heart" notes={fragrance.middleNotes} color={colors.purple[300]} />
            <View style={styles.noteDivider} />
            <NoteRow label="Base" notes={fragrance.baseNotes} color={colors.text.secondary} />
          </GlassCard>
        </View>

        {/* Performance */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Performance</Text>
          <View style={styles.performanceRow}>
            <PerformanceCard icon={<Clock size={20} color={colors.gold[400]} />} label="Longevity" value={fragrance.longevity} />
            <PerformanceCard icon={<Wind size={20} color={colors.purple[300]} />} label="Projection" value={fragrance.projection} />
          </View>
        </View>

        {/* Suitability */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Best For</Text>
          <GlassCard style={styles.suitabilityCard}>
            <SuitabilityRow icon={<Sun size={16} color={colors.gold[400]} />} label="Seasons" values={fragrance.seasonSuitability} />
            <View style={styles.noteDivider} />
            <SuitabilityRow icon={<Calendar size={16} color={colors.purple[300]} />} label="Occasions" values={fragrance.occasionSuitability} />
            <View style={styles.noteDivider} />
            <SuitabilityRow
              icon={fragrance.dayNight === 'Night' ? <Moon size={16} color={colors.purple[300]} /> : <Sun size={16} color={colors.gold[400]} />}
              label="Day / Night"
              values={[fragrance.dayNight]}
            />
          </GlassCard>
        </View>

        {/* Pricing */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>UK Pricing</Text>
            {fragrance.prices.some((p) => p.onSale) && (
              <View style={styles.dealBadge}>
                <Text style={styles.dealBadgeText}>Deal available</Text>
              </View>
            )}
          </View>
          <GlassCard style={styles.pricingCard}>
            {fragrance.prices.map((price, i) => (
              <View key={i} style={styles.priceRow}>
                <View style={styles.priceRetailerInfo}>
                  <Text style={styles.priceRetailer}>{price.retailer}</Text>
                  <Text style={styles.priceSize}>{price.size}</Text>
                </View>
                <View style={styles.priceRight}>
                  {price.onSale && price.salePrice && (
                    <Text style={styles.priceOriginal}>£{price.price}</Text>
                  )}
                  <Text style={[styles.priceCurrent, price.onSale && styles.priceSale]}>
                    £{price.onSale && price.salePrice ? price.salePrice : price.price}
                  </Text>
                  {price.inStock ? (
                    <View style={styles.inStockBadge}>
                      <Text style={styles.inStockText}>In stock</Text>
                    </View>
                  ) : (
                    <Text style={styles.outOfStock}>Out of stock</Text>
                  )}
                </View>
              </View>
            ))}
          </GlassCard>
          <Text style={styles.priceDisclaimer}>
            Prices are indicative and based on stored data. Always verify current pricing with the retailer before purchasing.
          </Text>
        </View>

        {/* Reviews */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Reviews</Text>
          {fragrance.reviews.map((review) => (
            <GlassCard key={review.id} style={styles.reviewCard}>
              <View style={styles.reviewHeader}>
                <View style={styles.reviewAuthorRow}>
                  <View style={styles.reviewAvatar}>
                    <Text style={styles.reviewAvatarText}>{review.author.charAt(0)}</Text>
                  </View>
                  <View>
                    <Text style={styles.reviewAuthor}>{review.author}</Text>
                    <View style={styles.reviewMetaRow}>
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} size={11} color={colors.gold[400]} fill={s <= review.rating ? colors.gold[400] : 'transparent'} />
                      ))}
                      <Text style={styles.reviewDate}>{new Date(review.date).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}</Text>
                    </View>
                  </View>
                </View>
                {review.source === 'professional' && (
                  <View style={styles.verifiedBadge}>
                    <Text style={styles.verifiedText}>Expert</Text>
                  </View>
                )}
              </View>
              <Text style={styles.reviewText}>{review.text}</Text>
              <View style={styles.reviewCharacteristics}>
                {review.characteristics.slice(0, 5).map((c) => (
                  <Tag key={c} label={c} color={colors.text.tertiary} backgroundColor={colors.surface} />
                ))}
              </View>
            </GlassCard>
          ))}
        </View>

        {/* Similar fragrances */}
        {similarFragrances.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Similar Fragrances</Text>
            <View style={styles.similarGrid}>
              {similarFragrances.map((sim) => (
                <FragranceCard key={sim.id} fragrance={sim} onPress={() => router.push(`/fragrance/${sim.id}`)} />
              ))}
            </View>
          </View>
        )}

        {/* Rate */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Rate This Fragrance</Text>
          <GlassCard style={styles.rateCard}>
            <View style={styles.rateStars}>
              {[1, 2, 3, 4, 5].map((star) => (
                <TouchableOpacity key={star} onPress={() => handleRate(star)} activeOpacity={0.7}>
                  <Star size={32} color={colors.gold[400]} fill={star <= selectedRating ? colors.gold[400] : 'transparent'} />
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.rateHint}>
              {selectedRating > 0 ? `You rated this ${selectedRating} star${selectedRating > 1 ? 's' : ''}` : 'Tap to rate'}
            </Text>
          </GlassCard>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom action bar */}
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.collectButton} onPress={handleAddToCollection} activeOpacity={0.8}>
          {inCollection ? (
            <>
              <Check size={20} color={colors.text.onPurple} />
              <Text style={styles.collectButtonText}>In Collection</Text>
            </>
          ) : (
            <>
              <Plus size={20} color={colors.text.onPurple} />
              <Text style={styles.collectButtonText}>Add to Collection</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

function NoteRow({ label, notes, color }: { label: string; notes: string[]; color: string }) {
  return (
    <View style={styles.noteRow}>
      <Text style={[styles.noteLabel, { color }]}>{label}</Text>
      <View style={styles.noteChips}>
        {notes.map((note) => (
          <View key={note} style={styles.noteChip}>
            <Text style={styles.noteChipText}>{note}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function PerformanceCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <GlassCard style={styles.performanceCard}>
      <View style={styles.performanceIcon}>{icon}</View>
      <Text style={styles.performanceLabel}>{label}</Text>
      <View style={styles.performanceBar}>
        <View style={[styles.performanceFill, { width: `${value * 10}%` }]} />
      </View>
      <Text style={styles.performanceValue}>{value}/10</Text>
    </GlassCard>
  );
}

function SuitabilityRow({ icon, label, values }: { icon: React.ReactNode; label: string; values: string[] }) {
  return (
    <View style={styles.suitabilityRow}>
      <View style={styles.suitabilityLabelRow}>
        {icon}
        <Text style={styles.suitabilityLabel}>{label}</Text>
      </View>
      <View style={styles.suitabilityValues}>
        {values.map((v) => (
          <Tag key={v} label={v} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scrollContent: { padding: spacing[6], paddingBottom: 120 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing[4] },
  iconButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  topBarRight: { flexDirection: 'row', gap: spacing[2] },
  hero: { marginBottom: spacing[6] },
  heroImageContainer: { borderRadius: radii['2xl'], overflow: 'hidden', borderWidth: 1, borderColor: colors.border, height: 320, position: 'relative', ...shadows.lg },
  heroImage: { width: '100%', height: '100%', position: 'absolute', top: 0, left: 0 },
  heroImageOverlay: { position: 'absolute', left: 0, right: 0, bottom: 0, top: 0, justifyContent: 'flex-end', padding: spacing[8] },
  heroGradient: { borderRadius: radii['2xl'], padding: spacing[8], alignItems: 'center', borderWidth: 1, borderColor: colors.border, ...shadows.lg },
  heroBrand: { fontFamily: fonts.sans.semibold, fontSize: fontSizes.sm, color: colors.gold[400], textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: spacing[1] },
  heroName: { fontFamily: fonts.serif.bold, fontSize: fontSizes['4xl'], color: colors.text.primary, textAlign: 'center', marginBottom: spacing[3] },
  heroMeta: { flexDirection: 'row', alignItems: 'center', gap: spacing[3], marginBottom: spacing[4] },
  heroRatingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  heroRating: { fontFamily: fonts.sans.semibold, fontSize: fontSizes.sm, color: colors.gold[400] },
  heroReviewCount: { fontFamily: fonts.sans.regular, fontSize: fontSizes.xs, color: colors.text.tertiary },
  heroType: { fontFamily: fonts.sans.regular, fontSize: fontSizes.xs, color: colors.text.tertiary, borderLeftWidth: 1, borderLeftColor: colors.border, paddingLeft: spacing[3] },
  heroTags: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2], justifyContent: 'center' },
  matchCard: { marginBottom: spacing[6] },
  matchHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing[2], marginBottom: spacing[4] },
  matchTitle: { fontFamily: fonts.serif.semibold, fontSize: fontSizes.lg, color: colors.text.primary },
  matchContent: { flexDirection: 'row', gap: spacing[4], alignItems: 'center' },
  matchReasons: { flex: 1, gap: spacing[2] },
  matchReasonRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing[2] },
  matchReasonDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.gold[400], marginTop: 7 },
  matchReasonText: { flex: 1, fontFamily: fonts.sans.regular, fontSize: fontSizes.sm, color: colors.text.secondary, lineHeight: fontSizes.sm * 1.5 },
  section: { marginBottom: spacing[6] },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing[3] },
  sectionTitle: { fontFamily: fonts.serif.semibold, fontSize: fontSizes.xl, color: colors.text.primary, marginBottom: spacing[3] },
  description: { fontFamily: fonts.sans.regular, fontSize: fontSizes.base, color: colors.text.secondary, lineHeight: fontSizes.base * 1.6 },
  notesCard: { gap: spacing[3] },
  noteRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing[3] },
  noteLabel: { fontFamily: fonts.sans.semibold, fontSize: fontSizes.sm, width: 50, flexShrink: 0 },
  noteChips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2], flex: 1 },
  noteChip: { paddingHorizontal: spacing[3], paddingVertical: spacing[1], backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: radii.sm },
  noteChipText: { fontFamily: fonts.sans.regular, fontSize: fontSizes.xs, color: colors.text.secondary },
  noteDivider: { height: 1, backgroundColor: colors.border },
  performanceRow: { flexDirection: 'row', gap: spacing[3] },
  performanceCard: { flex: 1, alignItems: 'center', gap: spacing[2], padding: spacing[4] },
  performanceIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.06)', alignItems: 'center', justifyContent: 'center' },
  performanceLabel: { fontFamily: fonts.sans.regular, fontSize: fontSizes.xs, color: colors.text.tertiary, textTransform: 'uppercase', letterSpacing: 0.5 },
  performanceBar: { width: '100%', height: 6, borderRadius: 3, backgroundColor: colors.border, overflow: 'hidden' },
  performanceFill: { height: '100%', borderRadius: 3, backgroundColor: colors.gold[400] },
  performanceValue: { fontFamily: fonts.sans.semibold, fontSize: fontSizes.sm, color: colors.text.primary },
  suitabilityCard: { gap: spacing[3] },
  suitabilityRow: { flexDirection: 'row', alignItems: 'center', gap: spacing[3] },
  suitabilityLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6, width: 90, flexShrink: 0 },
  suitabilityLabel: { fontFamily: fonts.sans.semibold, fontSize: fontSizes.sm, color: colors.text.secondary },
  suitabilityValues: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2], flex: 1 },
  dealBadge: { paddingHorizontal: spacing[3], paddingVertical: spacing[1], backgroundColor: 'rgba(61, 220, 132, 0.12)', borderRadius: radii.sm, borderWidth: 1, borderColor: 'rgba(61, 220, 132, 0.3)' },
  dealBadgeText: { fontFamily: fonts.sans.semibold, fontSize: fontSizes.xs, color: colors.success },
  pricingCard: { gap: spacing[3] },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  priceRetailerInfo: { flex: 1 },
  priceRetailer: { fontFamily: fonts.sans.semibold, fontSize: fontSizes.sm, color: colors.text.primary, marginBottom: 2 },
  priceSize: { fontFamily: fonts.sans.regular, fontSize: fontSizes.xs, color: colors.text.tertiary },
  priceRight: { flexDirection: 'row', alignItems: 'center', gap: spacing[2] },
  priceOriginal: { fontFamily: fonts.sans.regular, fontSize: fontSizes.sm, color: colors.text.tertiary, textDecorationLine: 'line-through' },
  priceCurrent: { fontFamily: fonts.sans.bold, fontSize: fontSizes.base, color: colors.text.primary },
  priceSale: { color: colors.error },
  inStockBadge: { paddingHorizontal: spacing[2], paddingVertical: 2, backgroundColor: 'rgba(61, 220, 132, 0.12)', borderRadius: radii.sm },
  inStockText: { fontFamily: fonts.sans.medium, fontSize: fontSizes['2xs'], color: colors.success },
  outOfStock: { fontFamily: fonts.sans.regular, fontSize: fontSizes['2xs'], color: colors.error },
  priceDisclaimer: { fontFamily: fonts.sans.regular, fontSize: fontSizes['2xs'], color: colors.text.tertiary, marginTop: spacing[2], lineHeight: fontSizes['2xs'] * 1.5 },
  reviewCard: { marginBottom: spacing[3] },
  reviewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing[3] },
  reviewAuthorRow: { flexDirection: 'row', gap: spacing[2], alignItems: 'center' },
  reviewAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.purple[800], alignItems: 'center', justifyContent: 'center' },
  reviewAvatarText: { fontFamily: fonts.serif.bold, fontSize: fontSizes.base, color: colors.gold[400] },
  reviewAuthor: { fontFamily: fonts.sans.semibold, fontSize: fontSizes.sm, color: colors.text.primary, marginBottom: 2 },
  reviewMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  reviewDate: { fontFamily: fonts.sans.regular, fontSize: fontSizes['2xs'], color: colors.text.tertiary, marginLeft: spacing[2] },
  verifiedBadge: { paddingHorizontal: spacing[2], paddingVertical: spacing[1], backgroundColor: 'rgba(245, 184, 60, 0.12)', borderRadius: radii.sm },
  verifiedText: { fontFamily: fonts.sans.semibold, fontSize: fontSizes['2xs'], color: colors.gold[400] },
  reviewText: { fontFamily: fonts.sans.regular, fontSize: fontSizes.sm, color: colors.text.secondary, lineHeight: fontSizes.sm * 1.6, marginBottom: spacing[3] },
  reviewCharacteristics: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] },
  similarGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[3], justifyContent: 'space-between' },
  rateCard: { alignItems: 'center', gap: spacing[2] },
  rateStars: { flexDirection: 'row', gap: spacing[2] },
  rateHint: { fontFamily: fonts.sans.regular, fontSize: fontSizes.sm, color: colors.text.tertiary },
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: spacing[4], paddingBottom: spacing[6], backgroundColor: 'rgba(10, 10, 15, 0.95)', borderTopWidth: 1, borderTopColor: colors.border },
  collectButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing[2], paddingVertical: spacing[4], backgroundColor: colors.purple[500], borderRadius: radii.lg, ...shadows.md },
  collectButtonText: { fontFamily: fonts.sans.semibold, fontSize: fontSizes.base, color: colors.text.onPurple },
  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing[4] },
  notFoundText: { fontFamily: fonts.serif.semibold, fontSize: fontSizes.xl, color: colors.text.primary },
  backLink: { fontFamily: fonts.sans.medium, fontSize: fontSizes.base, color: colors.gold[400] },
});
