import { useState, useRef } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, ScrollView, Animated, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Sparkles, ChevronRight, Check } from 'lucide-react-native';
import { router } from 'expo-router';
import { useApp } from '@/store/AppContext';
import { colors, fonts, fontSizes, radii, spacing, shadows } from '@/theme';
import { UserProfile, Season, Occasion } from '@/types/fragrance';

const { width: screenWidth } = Dimensions.get('window');

const KNOWLEDGE_LEVELS = [
  { value: 'new', label: "I'm completely new", desc: 'Just starting my fragrance journey' },
  { value: 'basics', label: 'I know the basics', desc: 'I understand a few notes and families' },
  { value: 'quite_a_lot', label: 'I know quite a lot', desc: 'I can identify notes and accords' },
  { value: 'enthusiast', label: "I'm a fragrance enthusiast", desc: 'Fragrances are a serious passion' },
  { value: 'expert', label: "I'm a fragrance expert", desc: 'I know perfumery inside out' },
];

const COLLECTION_SIZES = [
  { value: '0', label: '0', desc: 'Starting fresh' },
  { value: '1-3', label: '1–3', desc: 'A small selection' },
  { value: '4-10', label: '4–10', desc: 'A growing collection' },
  { value: '11-25', label: '11–25', desc: 'A serious collection' },
  { value: '26-50', label: '26–50', desc: 'A large collection' },
  { value: '50+', label: '50+', desc: 'A vast wardrobe' },
];

const GOALS = [
  'Find my signature scent',
  'Build a versatile collection',
  'Discover niche fragrances',
  'Get occasion-specific advice',
  'Find budget-friendly options',
  'Learn about fragrances',
];

const BUDGETS = [
  { value: 'under-30', label: 'Under £30' },
  { value: '30-60', label: '£30–£60' },
  { value: '60-100', label: '£60–£100' },
  { value: '100-200', label: '£100–£200' },
  { value: '200+', label: '£200+' },
];

const SEASONS: { value: Season; label: string }[] = [
  { value: 'Spring', label: 'Spring' },
  { value: 'Summer', label: 'Summer' },
  { value: 'Autumn', label: 'Autumn' },
  { value: 'Winter', label: 'Winter' },
];

const OCCASIONS: { value: Occasion; label: string }[] = [
  { value: 'Everyday', label: 'Everyday' },
  { value: 'Office', label: 'Office' },
  { value: 'Date', label: 'Date Night' },
  { value: 'Evening', label: 'Evening' },
  { value: 'Formal', label: 'Formal' },
  { value: 'Party', label: 'Party' },
  { value: 'Casual', label: 'Casual' },
  { value: 'Workout', label: 'Workout' },
];

export default function OnboardingScreen() {
  const { completeOnboarding } = useApp();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [knowledgeLevel, setKnowledgeLevel] = useState<string>('');
  const [collectionSize, setCollectionSize] = useState<string>('');
  const [goals, setGoals] = useState<string[]>([]);
  const [budget, setBudget] = useState<string>('');
  const [seasons, setSeasons] = useState<Season[]>([]);
  const [occasions, setOccasions] = useState<Occasion[]>([]);
  const scrollX = useRef(new Animated.Value(0)).current;
  const scrollRef = useRef<ScrollView>(null);

  const totalSteps = 7;

  const handleNext = () => {
    if (step < totalSteps - 1) {
      setStep(step + 1);
      scrollRef.current?.scrollTo({ x: (step + 1) * screenWidth, animated: true });
    }
  };

  const handleBack = () => {
    if (step > 0) {
      setStep(step - 1);
      scrollRef.current?.scrollTo({ x: (step - 1) * screenWidth, animated: true });
    }
  };

  const handleFinish = () => {
    completeOnboarding({
      name: name || 'Fragrance Lover',
      knowledgeLevel: knowledgeLevel as UserProfile['knowledgeLevel'],
      collectionSize: collectionSize as UserProfile['collectionSize'],
      goals,
      budget: budget as UserProfile['budget'],
      seasons,
      occasions,
    });
    router.replace('/(tabs)');
  };

  const canProceed = () => {
    switch (step) {
      case 0: return true;
      case 1: return knowledgeLevel !== '';
      case 2: return collectionSize !== '';
      case 3: return goals.length > 0;
      case 4: return budget !== '';
      case 5: return seasons.length > 0;
      case 6: return occasions.length > 0;
      default: return true;
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <LinearGradient
        colors={[colors.background, colors.purple[900], colors.background]}
        style={styles.background}
      />

      {/* Progress bar */}
      <View style={styles.progressContainer}>
        {Array.from({ length: totalSteps }).map((_, i) => (
          <View
            key={i}
            style={[styles.progressDot, i <= step ? styles.progressDotActive : null]}
          />
        ))}
      </View>

      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], { useNativeDriver: false })}
        scrollEventThrottle={16}
      >
        {/* Step 0: Welcome */}
        <View style={styles.step}>
          <View style={styles.welcomeContent}>
            <View style={styles.logoCircle}>
              <Sparkles size={48} color={colors.gold[400]} />
            </View>
            <Text style={styles.welcomeTitle}>Fragrance AI</Text>
            <Text style={styles.welcomeSubtitle}>Your personal AI fragrance concierge</Text>
            <Text style={styles.welcomeDesc}>
              Meet Xander — an AI fragrance consultant who gets to know your taste, your collection, and your world to recommend the perfect scent for any moment.
            </Text>
          </View>
        </View>

        {/* Step 1: Knowledge Level */}
        <View style={styles.step}>
          <Text style={styles.stepTitle}>How knowledgeable would you say you are about fragrances?</Text>
          <View style={styles.optionsContainer}>
            {KNOWLEDGE_LEVELS.map((level) => (
              <TouchableOpacity
                key={level.value}
                style={[styles.optionCard, knowledgeLevel === level.value && styles.optionCardSelected]}
                onPress={() => setKnowledgeLevel(level.value)}
                activeOpacity={0.8}
              >
                <View style={styles.optionTextContainer}>
                  <Text style={[styles.optionLabel, knowledgeLevel === level.value && styles.optionLabelSelected]}>
                    {level.label}
                  </Text>
                  <Text style={styles.optionDesc}>{level.desc}</Text>
                </View>
                {knowledgeLevel === level.value && (
                  <View style={styles.checkmark}>
                    <Check size={18} color={colors.gold[400]} />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Step 2: Collection Size */}
        <View style={styles.step}>
          <Text style={styles.stepTitle}>How many fragrances do you currently own?</Text>
          <View style={styles.gridContainer}>
            {COLLECTION_SIZES.map((size) => (
              <TouchableOpacity
                key={size.value}
                style={[styles.gridCard, collectionSize === size.value && styles.gridCardSelected]}
                onPress={() => setCollectionSize(size.value)}
                activeOpacity={0.8}
              >
                <Text style={[styles.gridCardLabel, collectionSize === size.value && styles.gridCardLabelSelected]}>
                  {size.label}
                </Text>
                <Text style={styles.gridCardDesc}>{size.desc}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Step 3: Goals */}
        <View style={styles.step}>
          <Text style={styles.stepTitle}>What are you hoping to get from Fragrance AI?</Text>
          <Text style={styles.stepHint}>Select all that apply</Text>
          <View style={styles.chipsContainer}>
            {GOALS.map((goal) => {
              const selected = goals.includes(goal);
              return (
                <TouchableOpacity
                  key={goal}
                  style={[styles.chip, selected && styles.chipSelected]}
                  onPress={() => setGoals(selected ? goals.filter((g) => g !== goal) : [...goals, goal])}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{goal}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Step 4: Budget */}
        <View style={styles.step}>
          <Text style={styles.stepTitle}>What is your usual fragrance budget?</Text>
          <View style={styles.optionsContainer}>
            {BUDGETS.map((b) => (
              <TouchableOpacity
                key={b.value}
                style={[styles.optionCard, budget === b.value && styles.optionCardSelected]}
                onPress={() => setBudget(b.value)}
                activeOpacity={0.8}
              >
                <Text style={[styles.optionLabel, budget === b.value && styles.optionLabelSelected]}>
                  {b.label}
                </Text>
                {budget === b.value && (
                  <View style={styles.checkmark}>
                    <Check size={18} color={colors.gold[400]} />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Step 5: Seasons */}
        <View style={styles.step}>
          <Text style={styles.stepTitle}>What seasons do you normally wear fragrance in?</Text>
          <Text style={styles.stepHint}>Select all that apply</Text>
          <View style={styles.seasonContainer}>
            {SEASONS.map((s) => {
              const selected = seasons.includes(s.value);
              return (
                <TouchableOpacity
                  key={s.value}
                  style={[styles.seasonCard, selected && styles.seasonCardSelected]}
                  onPress={() => setSeasons(selected ? seasons.filter((x) => x !== s.value) : [...seasons, s.value])}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.seasonText, selected && styles.seasonTextSelected]}>{s.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Step 6: Occasions */}
        <View style={styles.step}>
          <Text style={styles.stepTitle}>What occasions do you most often wear fragrance for?</Text>
          <Text style={styles.stepHint}>Select all that apply</Text>
          <View style={styles.chipsContainer}>
            {OCCASIONS.map((o) => {
              const selected = occasions.includes(o.value);
              return (
                <TouchableOpacity
                  key={o.value}
                  style={[styles.chip, selected && styles.chipSelected]}
                  onPress={() => setOccasions(selected ? occasions.filter((x) => x !== o.value) : [...occasions, o.value])}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{o.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {/* Navigation buttons */}
      <View style={styles.navContainer}>
        {step > 0 && (
          <TouchableOpacity style={styles.backButton} onPress={handleBack} activeOpacity={0.7}>
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>
        )}
        {step < totalSteps - 1 ? (
          <TouchableOpacity
            style={[styles.nextButton, !canProceed() && styles.nextButtonDisabled]}
            onPress={handleNext}
            disabled={!canProceed()}
            activeOpacity={0.8}
          >
            <Text style={styles.nextText}>Continue</Text>
            <ChevronRight size={20} color={colors.text.onPurple} />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.nextButton, !canProceed() && styles.nextButtonDisabled]}
            onPress={handleFinish}
            disabled={!canProceed()}
            activeOpacity={0.8}
          >
            <Text style={styles.nextText}>Enter Fragrance AI</Text>
            <Sparkles size={18} color={colors.text.onPurple} />
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  background: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    paddingTop: spacing[3],
    paddingBottom: spacing[2],
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.border,
  },
  progressDotActive: {
    backgroundColor: colors.gold[400],
    width: 24,
  },
  step: {
    width: screenWidth,
    padding: spacing[6],
    flex: 1,
  },
  welcomeContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[4],
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.purple[900],
    borderWidth: 1,
    borderColor: colors.gold[400],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing[4],
    ...shadows.gold,
  },
  welcomeTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes['5xl'],
    color: colors.text.primary,
    textAlign: 'center',
    letterSpacing: -1,
  },
  welcomeSubtitle: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.lg,
    color: colors.gold[400],
    textAlign: 'center',
  },
  welcomeDesc: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.base,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: fontSizes.base * 1.6,
    paddingHorizontal: spacing[4],
  },
  stepTitle: {
    fontFamily: fonts.serif.semibold,
    fontSize: fontSizes['2xl'],
    color: colors.text.primary,
    marginBottom: spacing[5],
    lineHeight: fontSizes['2xl'] * 1.25,
  },
  stepHint: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.sm,
    color: colors.text.tertiary,
    marginBottom: spacing[4],
  },
  optionsContainer: {
    gap: spacing[3],
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing[4],
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  optionCardSelected: {
    borderColor: colors.gold[400],
    backgroundColor: 'rgba(245, 184, 60, 0.06)',
  },
  optionTextContainer: {
    flex: 1,
  },
  optionLabel: {
    fontFamily: fonts.sans.semibold,
    fontSize: fontSizes.base,
    color: colors.text.primary,
    marginBottom: 2,
  },
  optionLabelSelected: {
    color: colors.gold[400],
  },
  optionDesc: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.sm,
    color: colors.text.tertiary,
  },
  checkmark: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(245, 184, 60, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[3],
  },
  gridCard: {
    width: (screenWidth - spacing[6] * 2 - spacing[3] * 2) / 3,
    padding: spacing[4],
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    gap: spacing[1],
  },
  gridCardSelected: {
    borderColor: colors.gold[400],
    backgroundColor: 'rgba(245, 184, 60, 0.06)',
  },
  gridCardLabel: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes['2xl'],
    color: colors.text.primary,
  },
  gridCardLabelSelected: {
    color: colors.gold[400],
  },
  gridCardDesc: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.xs,
    color: colors.text.tertiary,
    textAlign: 'center',
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[2],
  },
  chip: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipSelected: {
    borderColor: colors.purple[400],
    backgroundColor: colors.purple[900],
  },
  chipText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.sm,
    color: colors.text.secondary,
  },
  chipTextSelected: {
    color: colors.purple[100],
  },
  seasonContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[3],
  },
  seasonCard: {
    width: (screenWidth - spacing[6] * 2 - spacing[3]) / 2,
    padding: spacing[5],
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  seasonCardSelected: {
    borderColor: colors.gold[400],
    backgroundColor: 'rgba(245, 184, 60, 0.06)',
  },
  seasonText: {
    fontFamily: fonts.serif.semibold,
    fontSize: fontSizes.xl,
    color: colors.text.primary,
  },
  seasonTextSelected: {
    color: colors.gold[400],
  },
  navContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing[6],
    gap: spacing[4],
  },
  backButton: {
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
  },
  backText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.base,
    color: colors.text.tertiary,
  },
  nextButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
    paddingVertical: spacing[4],
    backgroundColor: colors.purple[500],
    borderRadius: radii.lg,
    ...shadows.md,
  },
  nextButtonDisabled: {
    opacity: 0.4,
  },
  nextText: {
    fontFamily: fonts.sans.semibold,
    fontSize: fontSizes.base,
    color: colors.text.onPurple,
  },
});
