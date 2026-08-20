import { useState, useMemo } from 'react';
import { View, StyleSheet, Text, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Sun, Wind, Droplets, Clock, ChevronRight, Sparkles, TrendingUp, Plus } from 'lucide-react-native';
import { router } from 'expo-router';
import { useApp } from '@/store/AppContext';
import { GlassCard } from '@/components/GlassCard';
import { FragranceCard } from '@/components/FragranceCard';
import { MatchScore } from '@/components/MatchScore';
import { colors, fonts, fontSizes, radii, spacing, shadows } from '@/theme';
import { getSimulatedWeather, getWeatherContext } from '@/utils/weatherService';
import { getRecommendations, getCollectionGapAnalysis } from '@/utils/recommendationEngine';
import { WeatherData } from '@/types/fragrance';

export default function HomeScreen() {
  const { profile, fragrances, collection } = useApp();
  const [refreshing, setRefreshing] = useState(false);

  const weather = useMemo<WeatherData>(() => getSimulatedWeather(), []);
  const recommendations = useMemo(
    () => getRecommendations(fragrances, profile, collection, weather, 5),
    [fragrances, profile, collection, weather]
  );
  const gapAnalysis = useMemo(
    () => getCollectionGapAnalysis(fragrances, collection),
    [fragrances, collection]
  );

  const topPick = recommendations[0];
  const hour = new Date().getHours();
  let greeting = 'Good evening';
  if (hour < 12) greeting = 'Good morning';
  else if (hour < 18) greeting = 'Good afternoon';

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.gold[400]} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{greeting}, {profile.name}</Text>
            <Text style={styles.subtitle}>Here's your fragrance outlook</Text>
          </View>
          <TouchableOpacity style={styles.premiumBadge} onPress={() => router.push('/(tabs)/profile')}>
            <Sparkles size={14} color={colors.gold[400]} />
            <Text style={styles.premiumText}>Premium</Text>
          </TouchableOpacity>
        </View>

        {/* Weather widget */}
        <GlassCard style={styles.weatherCard} gradient>
          <View style={styles.weatherHeader}>
            <View style={styles.weatherMain}>
              <View style={styles.weatherIconRow}>
                <Sun size={28} color={colors.gold[400]} />
                <Text style={styles.weatherTemp}>{weather.temperature}°C</Text>
              </View>
              <Text style={styles.weatherCondition}>{weather.condition}</Text>
            </View>
            <View style={styles.weatherDetails}>
              <View style={styles.weatherDetailRow}>
                <Wind size={14} color={colors.text.tertiary} />
                <Text style={styles.weatherDetailText}>{weather.windSpeed} km/h</Text>
              </View>
              <View style={styles.weatherDetailRow}>
                <Droplets size={14} color={colors.text.tertiary} />
                <Text style={styles.weatherDetailText}>{weather.humidity}% humidity</Text>
              </View>
              <View style={styles.weatherDetailRow}>
                <Sparkles size={14} color={colors.text.tertiary} />
                <Text style={styles.weatherDetailText}>UV {weather.uvIndex}</Text>
              </View>
              <View style={styles.weatherDetailRow}>
                <Clock size={14} color={colors.text.tertiary} />
                <Text style={styles.weatherDetailText}>{weather.isDay ? 'Daytime' : 'Evening'}</Text>
              </View>
            </View>
          </View>
          <View style={styles.weatherContext}>
            <Text style={styles.weatherContextText}>{getWeatherContext(weather)}</Text>
          </View>
        </GlassCard>

        {/* Xander's Pick */}
        {topPick && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Sparkles size={18} color={colors.gold[400]} />
                <Text style={styles.sectionTitle}>Xander's Pick For You</Text>
              </View>
            </View>

            <TouchableOpacity activeOpacity={0.9} onPress={() => router.push(`/fragrance/${topPick.fragrance.id}`)}>
              <GlassCard style={styles.pickCard} padding={0}>
                <LinearGradient
                  colors={[colors.purple[900], colors.surface, colors.background]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.pickImageContainer}
                >
                  <View style={styles.pickImageContent}>
                    <Text style={styles.pickBrand}>{topPick.fragrance.brand}</Text>
                    <Text style={styles.pickName}>{topPick.fragrance.name}</Text>
                    <View style={styles.pickAccords}>
                      {topPick.fragrance.accords.slice(0, 3).map((accord) => (
                        <View key={accord} style={styles.pickAccord}>
                          <Text style={styles.pickAccordText}>{accord}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                  <View style={styles.pickMatchContainer}>
                    <MatchScore score={topPick.score} size="md" />
                  </View>
                </LinearGradient>

                <View style={styles.pickInfo}>
                  <Text style={styles.pickDescription}>{topPick.fragrance.description}</Text>
                  <View style={styles.pickReasons}>
                    {topPick.reasons.slice(0, 3).map((reason, i) => (
                      <View key={i} style={styles.pickReasonRow}>
                        <View style={styles.pickReasonDot} />
                        <Text style={styles.pickReasonText}>{reason}</Text>
                      </View>
                    ))}
                  </View>
                  <View style={styles.pickFooter}>
                    <Text style={styles.pickPrice}>
                      From £{topPick.fragrance.prices.reduce((min, p) => Math.min(min, p.onSale && p.salePrice ? p.salePrice : p.price), Infinity)}
                    </Text>
                    <View style={styles.pickCta}>
                      <Text style={styles.pickCtaText}>View details</Text>
                      <ChevronRight size={16} color={colors.gold[400]} />
                    </View>
                  </View>
                </View>
              </GlassCard>
            </TouchableOpacity>
          </View>
        )}

        {/* From Your Collection */}
        {collection.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Text style={styles.sectionTitle}>From Your Collection</Text>
              </View>
              <TouchableOpacity onPress={() => router.push('/(tabs)/collection')}>
                <Text style={styles.seeAllText}>See all</Text>
              </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
              {collection.slice(0, 4).map((item) => {
                const fragrance = fragrances.find((f) => f.id === item.fragranceId);
                if (!fragrance) return null;
                return (
                  <FragranceCard
                    key={item.fragranceId}
                    fragrance={fragrance}
                    onPress={() => router.push(`/fragrance/${fragrance.id}`)}
                  />
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* Collection Gap Analysis */}
        {collection.length > 0 && gapAnalysis.gaps.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <TrendingUp size={18} color={colors.purple[300]} />
                <Text style={styles.sectionTitle}>Complete Your Collection</Text>
              </View>
            </View>
            <GlassCard style={styles.gapCard}>
              {gapAnalysis.gaps.slice(0, 3).map((gap, i) => (
                <View key={i} style={styles.gapRow}>
                  <View style={styles.gapDot} />
                  <Text style={styles.gapText}>{gap}</Text>
                </View>
              ))}
              {gapAnalysis.strengths.length > 0 && (
                <View style={styles.gapStrengthsContainer}>
                  <Text style={styles.gapStrengthsTitle}>Your strengths</Text>
                  {gapAnalysis.strengths.slice(0, 2).map((s, i) => (
                    <View key={i} style={styles.gapRow}>
                      <View style={[styles.gapDot, styles.gapDotStrength]} />
                      <Text style={styles.gapText}>{s}</Text>
                    </View>
                  ))}
                </View>
              )}
            </GlassCard>
          </View>
        )}

        {/* Discover Something New */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionTitle}>Discover Something New</Text>
            </View>
            <TouchableOpacity onPress={() => router.push('/(tabs)/discover')}>
              <Text style={styles.seeAllText}>See all</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.grid}>
            {recommendations.slice(1, 5).map((rec) => (
              <FragranceCard
                key={rec.fragrance.id}
                fragrance={rec.fragrance}
                matchScore={rec.score}
                onPress={() => router.push(`/fragrance/${rec.fragrance.id}`)}
              />
            ))}
          </View>
        </View>

        {/* Empty collection CTA */}
        {collection.length === 0 && (
          <View style={styles.section}>
            <GlassCard style={styles.emptyCta}>
              <Text style={styles.emptyCtaTitle}>Start Your Collection</Text>
              <Text style={styles.emptyCtaDesc}>
                Add fragrances you own so Xander can give you personalised recommendations based on what you already have.
              </Text>
              <TouchableOpacity
                style={styles.emptyCtaButton}
                onPress={() => router.push('/(tabs)/discover')}
                activeOpacity={0.8}
              >
                <Plus size={18} color={colors.text.onPurple} />
                <Text style={styles.emptyCtaButtonText}>Browse Fragrances</Text>
              </TouchableOpacity>
            </GlassCard>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: spacing[6],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing[6],
  },
  greeting: {
    fontFamily: fonts.serif.semibold,
    fontSize: fontSizes['3xl'],
    color: colors.text.primary,
    lineHeight: fontSizes['3xl'] * 1.2,
  },
  subtitle: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.sm,
    color: colors.text.tertiary,
    marginTop: 4,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    backgroundColor: 'rgba(245, 184, 60, 0.1)',
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.borderGold,
  },
  premiumText: {
    fontFamily: fonts.sans.semibold,
    fontSize: fontSizes.xs,
    color: colors.gold[400],
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  weatherCard: {
    marginBottom: spacing[6],
  },
  weatherHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  weatherMain: {
    flex: 1,
  },
  weatherIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  weatherTemp: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes['3xl'],
    color: colors.text.primary,
  },
  weatherCondition: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.base,
    color: colors.text.secondary,
    marginTop: 4,
  },
  weatherDetails: {
    gap: spacing[2],
  },
  weatherDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  weatherDetailText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.sm,
    color: colors.text.tertiary,
  },
  weatherContext: {
    marginTop: spacing[4],
    paddingTop: spacing[4],
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  weatherContextText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.sm,
    color: colors.text.secondary,
    lineHeight: fontSizes.sm * 1.5,
  },
  section: {
    marginBottom: spacing[6],
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[3],
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  sectionTitle: {
    fontFamily: fonts.serif.semibold,
    fontSize: fontSizes.xl,
    color: colors.text.primary,
  },
  seeAllText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.sm,
    color: colors.gold[400],
  },
  pickCard: {
    overflow: 'hidden',
  },
  pickImageContainer: {
    height: 200,
    padding: spacing[5],
    position: 'relative',
  },
  pickImageContent: {
    flex: 1,
    justifyContent: 'center',
  },
  pickBrand: {
    fontFamily: fonts.sans.semibold,
    fontSize: fontSizes.xs,
    color: colors.gold[400],
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  pickName: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes['3xl'],
    color: colors.text.primary,
    marginBottom: spacing[3],
  },
  pickAccords: {
    flexDirection: 'row',
    gap: spacing[2],
    flexWrap: 'wrap',
  },
  pickAccord: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: radii.sm,
  },
  pickAccordText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.xs,
    color: colors.text.secondary,
  },
  pickMatchContainer: {
    position: 'absolute',
    bottom: spacing[4],
    right: spacing[4],
  },
  pickInfo: {
    padding: spacing[5],
  },
  pickDescription: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.sm,
    color: colors.text.secondary,
    lineHeight: fontSizes.sm * 1.6,
    marginBottom: spacing[4],
  },
  pickReasons: {
    gap: spacing[2],
    marginBottom: spacing[4],
  },
  pickReasonRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[2],
  },
  pickReasonDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.gold[400],
    marginTop: 7,
  },
  pickReasonText: {
    flex: 1,
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.sm,
    color: colors.text.secondary,
    lineHeight: fontSizes.sm * 1.5,
  },
  pickFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing[4],
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  pickPrice: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.lg,
    color: colors.gold[400],
  },
  pickCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pickCtaText: {
    fontFamily: fonts.sans.semibold,
    fontSize: fontSizes.sm,
    color: colors.gold[400],
  },
  horizontalScroll: {
    gap: spacing[3],
    paddingRight: spacing[6],
  },
  gapCard: {
    gap: spacing[2],
  },
  gapRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[2],
  },
  gapDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.purple[400],
    marginTop: 7,
  },
  gapDotStrength: {
    backgroundColor: colors.success,
  },
  gapText: {
    flex: 1,
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.sm,
    color: colors.text.secondary,
    lineHeight: fontSizes.sm * 1.5,
  },
  gapStrengthsContainer: {
    marginTop: spacing[3],
    paddingTop: spacing[3],
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing[2],
  },
  gapStrengthsTitle: {
    fontFamily: fonts.sans.semibold,
    fontSize: fontSizes.xs,
    color: colors.success,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: spacing[1],
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[3],
    justifyContent: 'space-between',
  },
  emptyCta: {
    alignItems: 'center',
    gap: spacing[3],
  },
  emptyCtaTitle: {
    fontFamily: fonts.serif.semibold,
    fontSize: fontSizes['2xl'],
    color: colors.text.primary,
  },
  emptyCtaDesc: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.sm,
    color: colors.text.tertiary,
    textAlign: 'center',
    lineHeight: fontSizes.sm * 1.6,
  },
  emptyCtaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    paddingHorizontal: spacing[5],
    paddingVertical: spacing[3],
    backgroundColor: colors.purple[500],
    borderRadius: radii.lg,
    marginTop: spacing[2],
    ...shadows.md,
  },
  emptyCtaButtonText: {
    fontFamily: fonts.sans.semibold,
    fontSize: fontSizes.base,
    color: colors.text.onPurple,
  },
});
