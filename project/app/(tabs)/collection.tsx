import { useState, useMemo } from 'react';
import { View, StyleSheet, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plus, Star, Trash2, Calendar, Sparkles } from 'lucide-react-native';
import { router } from 'expo-router';
import { useApp } from '@/store/AppContext';
import { GlassCard } from '@/components/GlassCard';
import { EmptyState } from '@/components/EmptyState';
import { colors, fonts, fontSizes, radii, spacing, shadows } from '@/theme';
import { getCollectionGapAnalysis } from '@/utils/recommendationEngine';

export default function CollectionScreen() {
  const { collection, fragrances, removeFromCollection, ratings } = useApp();

  const collectionWithFragrances = useMemo(
    () =>
      collection
        .map((item) => ({
          ...item,
          fragrance: fragrances.find((f) => f.id === item.fragranceId),
        }))
        .filter((item) => item.fragrance !== undefined),
    [collection, fragrances]
  );

  const gapAnalysis = useMemo(
    () => getCollectionGapAnalysis(fragrances, collection),
    [fragrances, collection]
  );

  const handleRemove = (fragranceId: string, name: string) => {
    Alert.alert('Remove from collection', `Remove ${name} from your collection?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => removeFromCollection(fragranceId),
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>My Collection</Text>
            <Text style={styles.subtitle}>
              {collection.length} {collection.length === 1 ? 'fragrance' : 'fragrances'}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => router.push('/(tabs)/discover')}
            activeOpacity={0.8}
          >
            <Plus size={20} color={colors.text.onPurple} />
          </TouchableOpacity>
        </View>

        {collection.length === 0 ? (
          <EmptyState
            icon={<Plus size={48} color={colors.text.tertiary} />}
            title="Your collection is empty"
            message="Add fragrances you own to get personalised recommendations and collection gap analysis from Xander."
            action={
              <TouchableOpacity
                style={styles.emptyCta}
                onPress={() => router.push('/(tabs)/discover')}
                activeOpacity={0.8}
              >
                <Plus size={18} color={colors.text.onPurple} />
                <Text style={styles.emptyCtaText}>Add your first fragrance</Text>
              </TouchableOpacity>
            }
          />
        ) : (
          <>
            {/* Collection stats */}
            <GlassCard style={styles.statsCard} gradient>
              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{collection.length}</Text>
                  <Text style={styles.statLabel}>Total</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>
                    {collection.filter((c) => c.fullBottle).length}
                  </Text>
                  <Text style={styles.statLabel}>Full Bottles</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>
                    {collection.filter((c) => c.personalRating >= 4).length}
                  </Text>
                  <Text style={styles.statLabel}>Loved</Text>
                </View>
              </View>
            </GlassCard>

            {/* Gap analysis */}
            {(gapAnalysis.gaps.length > 0 || gapAnalysis.strengths.length > 0) && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Sparkles size={16} color={colors.purple[300]} />
                  <Text style={styles.sectionTitle}>Collection Intelligence</Text>
                </View>
                <GlassCard style={styles.gapCard}>
                  {gapAnalysis.strengths.length > 0 && (
                    <View style={styles.gapSection}>
                      <Text style={styles.gapSectionTitle}>Strengths</Text>
                      {gapAnalysis.strengths.map((s, i) => (
                        <View key={i} style={styles.gapRow}>
                          <View style={[styles.gapDot, styles.gapDotStrength]} />
                          <Text style={styles.gapText}>{s}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                  {gapAnalysis.gaps.length > 0 && (
                    <View style={styles.gapSection}>
                      <Text style={styles.gapSectionTitle}>Areas to explore</Text>
                      {gapAnalysis.gaps.map((g, i) => (
                        <View key={i} style={styles.gapRow}>
                          <View style={styles.gapDot} />
                          <Text style={styles.gapText}>{g}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </GlassCard>
              </View>
            )}

            {/* Collection list */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Your Fragrances</Text>
              <View style={styles.collectionList}>
                {collectionWithFragrances.map((item) => {
                  const fragrance = item.fragrance!;
                  const userRating = ratings[item.fragranceId] || item.personalRating;
                  return (
                    <TouchableOpacity
                      key={item.fragranceId}
                      activeOpacity={0.9}
                      onPress={() => router.push(`/fragrance/${fragrance.id}`)}
                    >
                      <GlassCard style={styles.collectionItem}>
                        <View style={styles.itemHeader}>
                          <View style={styles.itemImageContainer}>
                            <Text style={styles.itemInitial}>{fragrance.brand.charAt(0)}</Text>
                          </View>
                          <View style={styles.itemInfo}>
                            <Text style={styles.itemBrand}>{fragrance.brand}</Text>
                            <Text style={styles.itemName}>{fragrance.name}</Text>
                            <View style={styles.itemAccords}>
                              {fragrance.accords.slice(0, 3).map((a) => (
                                <View key={a} style={styles.itemAccord}>
                                  <Text style={styles.itemAccordText}>{a}</Text>
                                </View>
                              ))}
                            </View>
                          </View>
                          <TouchableOpacity
                            style={styles.removeButton}
                            onPress={() => handleRemove(item.fragranceId, fragrance.name)}
                          >
                            <Trash2 size={16} color={colors.text.tertiary} />
                          </TouchableOpacity>
                        </View>
                        <View style={styles.itemFooter}>
                          <View style={styles.itemRating}>
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                size={14}
                                color={colors.gold[400]}
                                fill={star <= userRating ? colors.gold[400] : 'transparent'}
                              />
                            ))}
                          </View>
                          <View style={styles.itemDateRow}>
                            <Calendar size={12} color={colors.text.tertiary} />
                            <Text style={styles.itemDate}>
                              {new Date(item.dateAcquired).toLocaleDateString('en-GB', {
                                month: 'short',
                                year: 'numeric',
                              })}
                            </Text>
                          </View>
                        </View>
                      </GlassCard>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </>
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
  title: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes['3xl'],
    color: colors.text.primary,
  },
  subtitle: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.sm,
    color: colors.text.tertiary,
    marginTop: 4,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.purple[500],
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.md,
  },
  emptyCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    paddingHorizontal: spacing[5],
    paddingVertical: spacing[3],
    backgroundColor: colors.purple[500],
    borderRadius: radii.lg,
    ...shadows.md,
  },
  emptyCtaText: {
    fontFamily: fonts.sans.semibold,
    fontSize: fontSizes.base,
    color: colors.text.onPurple,
  },
  statsCard: {
    marginBottom: spacing[6],
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes['2xl'],
    color: colors.gold[400],
  },
  statLabel: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.xs,
    color: colors.text.tertiary,
    marginTop: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: colors.border,
  },
  section: {
    marginBottom: spacing[6],
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    marginBottom: spacing[3],
  },
  sectionTitle: {
    fontFamily: fonts.serif.semibold,
    fontSize: fontSizes.xl,
    color: colors.text.primary,
  },
  gapCard: {
    gap: spacing[3],
  },
  gapSection: {
    gap: spacing[2],
  },
  gapSectionTitle: {
    fontFamily: fonts.sans.semibold,
    fontSize: fontSizes.xs,
    color: colors.text.tertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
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
  collectionList: {
    gap: spacing[3],
  },
  collectionItem: {
    padding: spacing[4],
  },
  itemHeader: {
    flexDirection: 'row',
    gap: spacing[3],
  },
  itemImageContainer: {
    width: 56,
    height: 56,
    borderRadius: radii.md,
    backgroundColor: colors.purple[900],
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  itemInitial: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes['2xl'],
    color: colors.gold[400],
  },
  itemInfo: {
    flex: 1,
  },
  itemBrand: {
    fontFamily: fonts.sans.semibold,
    fontSize: fontSizes['2xs'],
    color: colors.text.tertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  itemName: {
    fontFamily: fonts.serif.semibold,
    fontSize: fontSizes.lg,
    color: colors.text.primary,
    marginBottom: spacing[2],
  },
  itemAccords: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  itemAccord: {
    paddingHorizontal: spacing[2],
    paddingVertical: 2,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: radii.sm,
  },
  itemAccordText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes['2xs'],
    color: colors.text.secondary,
  },
  removeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.04)',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing[3],
    paddingTop: spacing[3],
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  itemRating: {
    flexDirection: 'row',
    gap: 2,
  },
  itemDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  itemDate: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.xs,
    color: colors.text.tertiary,
  },
});
