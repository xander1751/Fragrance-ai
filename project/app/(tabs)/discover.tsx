import { useState, useMemo } from 'react';
import { View, StyleSheet, Text, TextInput, ScrollView, TouchableOpacity, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, SlidersHorizontal, X } from 'lucide-react-native';
import { router } from 'expo-router';
import { useApp } from '@/store/AppContext';
import { FragranceCard } from '@/components/FragranceCard';
import { GlassCard } from '@/components/GlassCard';
import { EmptyState } from '@/components/EmptyState';
import { colors, fonts, fontSizes, radii, spacing } from '@/theme';
import { Fragrance } from '@/types/fragrance';

const FILTERS = [
  { label: 'All', value: 'all' },
  { label: 'Fresh', value: 'Fresh' },
  { label: 'Sweet', value: 'Sweet' },
  { label: 'Woody', value: 'Woody' },
  { label: 'Warm', value: 'Warm' },
  { label: 'Spicy', value: 'Spicy' },
  { label: 'Vanilla', value: 'Vanilla' },
  { label: 'Gourmand', value: 'Gourmand' },
  { label: 'Aquatic', value: 'Aquatic' },
  { label: 'Luxury', value: 'luxury' },
  { label: 'Budget', value: 'budget' },
  { label: 'Summer', value: 'Summer' },
  { label: 'Winter', value: 'Winter' },
  { label: 'Date Night', value: 'date-night' },
  { label: 'Office', value: 'Office' },
];

export default function DiscoverScreen() {
  const { fragrances } = useApp();
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  const filtered = useMemo(() => {
    let result = fragrances;

    if (search.trim()) {
      const lower = search.toLowerCase();
      result = result.filter((f) => {
        const allNotes = [...f.topNotes, ...f.middleNotes, ...f.baseNotes].join(' ').toLowerCase();
        return (
          f.name.toLowerCase().includes(lower) ||
          f.brand.toLowerCase().includes(lower) ||
          f.house.toLowerCase().includes(lower) ||
          f.accords.some((a) => a.toLowerCase().includes(lower)) ||
          allNotes.includes(lower) ||
          f.tags.some((t) => t.toLowerCase().includes(lower))
        );
      });
    }

    if (activeFilter !== 'all') {
      result = result.filter((f) => {
        return (
          f.accords.some((a) => a === activeFilter) ||
          f.seasonSuitability.includes(activeFilter as any) ||
          f.occasionSuitability.includes(activeFilter as any) ||
          (activeFilter === 'luxury' && f.averagePrice >= 100) ||
          (activeFilter === 'budget' && f.averagePrice <= 35) ||
          (activeFilter === 'date-night' && (f.occasionSuitability.includes('Date') || f.tags.includes('date-night')))
        );
      });
    }

    return result;
  }, [fragrances, search, activeFilter]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Discover</Text>
        <Text style={styles.subtitle}>Explore the fragrance world</Text>
      </View>

      {/* Search bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Search size={18} color={colors.text.tertiary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search fragrances, notes, brands..."
            placeholderTextColor={colors.text.tertiary}
            value={search}
            onChangeText={setSearch}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <X size={18} color={colors.text.tertiary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Filters */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filtersContainer}
      >
        {FILTERS.map((filter) => (
          <TouchableOpacity
            key={filter.value}
            style={[styles.filterChip, activeFilter === filter.value && styles.filterChipActive]}
            onPress={() => setActiveFilter(filter.value)}
            activeOpacity={0.8}
          >
            <Text style={[styles.filterText, activeFilter === filter.value && styles.filterTextActive]}>
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Results */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.columnWrapper}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            title="No fragrances found"
            message="Try adjusting your search or filters to find what you're looking for."
          />
        }
        renderItem={({ item }) => (
          <FragranceCard fragrance={item} onPress={() => router.push(`/fragrance/${item.id}`)} />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: spacing[6],
    paddingBottom: spacing[2],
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
  searchContainer: {
    paddingHorizontal: spacing[6],
    marginBottom: spacing[4],
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.base,
    color: colors.text.primary,
    padding: 0,
  },
  filtersContainer: {
    paddingHorizontal: spacing[6],
    gap: spacing[2],
    paddingBottom: spacing[4],
  },
  filterChip: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    backgroundColor: colors.surface,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterChipActive: {
    backgroundColor: colors.purple[500],
    borderColor: colors.purple[500],
  },
  filterText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.sm,
    color: colors.text.secondary,
  },
  filterTextActive: {
    color: colors.text.onPurple,
  },
  listContent: {
    padding: spacing[6],
    paddingTop: spacing[2],
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: spacing[3],
  },
});
