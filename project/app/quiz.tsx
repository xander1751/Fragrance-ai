import React, { useState, useRef } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, ScrollView, Dimensions, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Sparkles, ChevronRight, Check, X } from 'lucide-react-native';
import { router } from 'expo-router';
import { useApp } from '@/store/AppContext';
import { colors, fonts, fontSizes, radii, spacing, shadows } from '@/theme';
import { UserProfile, Season, Occasion } from '@/types/fragrance';

const { width: screenWidth } = Dimensions.get('window');

const NOTES = [
  'Vanilla', 'Woody', 'Citrus', 'Floral', 'Spicy', 'Sweet', 'Fresh',
  'Musk', 'Leather', 'Tobacco', 'Fruity', 'Aquatic', 'Smoky', 'Powdery',
];

const ACCORDS = [
  'Warm', 'Fresh', 'Sweet', 'Woody', 'Spicy', 'Dark', 'Clean',
  'Gourmand', 'Aromatic', 'Oriental', 'Floral', 'Musky',
];

const IMPRESSIONS = [
  'Confident', 'Approachable', 'Mysterious', 'Sophisticated', 'Energetic',
  'Calm', 'Bold', 'Subtle', 'Luxurious', 'Young',
];

interface QuizOption {
  value: string;
  label: string;
  desc: string;
}

interface QuizStep {
  title: string;
  hint?: string;
  type: 'multi' | 'single';
  options: string[] | QuizOption[];
  field: string;
}

const QUIZ_STEPS: QuizStep[] = [
  {
    title: 'What are your favourite fragrance notes?',
    hint: 'Select all that appeal to you',
    type: 'multi',
    options: NOTES,
    field: 'favoriteNotes',
  },
  {
    title: 'Any notes you particularly dislike?',
    hint: 'Select all that you tend to avoid',
    type: 'multi',
    options: NOTES,
    field: 'dislikedNotes',
  },
  {
    title: 'Which accords draw you in?',
    hint: 'Select your favourites',
    type: 'multi',
    options: ACCORDS,
    field: 'favoriteAccords',
  },
  {
    title: 'How strong do you like your fragrances?',
    hint: 'Think about longevity and intensity',
    type: 'single',
    options: [
      { value: 'light', label: 'Light', desc: 'Subtle, close to skin' },
      { value: 'moderate', label: 'Moderate', desc: 'Noticeable but not loud' },
      { value: 'strong', label: 'Strong', desc: 'Bold and long-lasting' },
      { value: 'very_strong', label: 'Very strong', desc: 'Room-filling presence' },
    ],
    field: 'preferredStrength',
  },
  {
    title: 'How much projection do you prefer?',
    hint: 'How far should your fragrance travel?',
    type: 'single',
    options: [
      { value: 'intimate', label: 'Intimate', desc: 'Only those very close' },
      { value: 'moderate', label: 'Moderate', desc: 'A pleasant aura' },
      { value: 'bold', label: 'Bold', desc: 'Makes a statement' },
      { value: 'room_filling', label: 'Room-filling', desc: 'Unmistakable presence' },
    ],
    field: 'preferredProjection',
  },
  {
    title: 'Do you prefer day or night fragrances?',
    type: 'single',
    options: [
      { value: 'Day', label: 'Day', desc: 'Fresh and light' },
      { value: 'Night', label: 'Night', desc: 'Rich and warm' },
      { value: 'Both', label: 'Both equally', desc: 'I enjoy variety' },
    ],
    field: 'dayNightPreference',
  },
  {
    title: 'What impression do you want your fragrance to leave?',
    hint: 'Select all that resonate',
    type: 'multi',
    options: IMPRESSIONS,
    field: 'desiredImpression',
  },
  {
    title: 'How adventurous are you with fragrances?',
    type: 'single',
    options: [
      { value: 'safe', label: 'I play it safe', desc: 'Crowd-pleasers and classics' },
      { value: 'somewhat_adventurous', label: 'Somewhat adventurous', desc: 'I enjoy trying new things' },
      { value: 'very_adventurous', label: 'Very adventurous', desc: 'I love the unusual and unique' },
    ],
    field: 'adventurousness',
  },
];

export default function QuizScreen() {
  const { completeQuiz, profile } = useApp();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[] | string>>({
    favoriteNotes: profile.favoriteNotes || [],
    dislikedNotes: profile.dislikedNotes || [],
    favoriteAccords: profile.favoriteAccords || [],
    preferredStrength: profile.preferredStrength || 'moderate',
    preferredProjection: profile.preferredProjection || 'moderate',
    dayNightPreference: profile.dayNightPreference || 'Both',
    desiredImpression: profile.desiredImpression ? profile.desiredImpression.split(', ') : [],
    adventurousness: profile.adventurousness || 'somewhat_adventurous',
  });
  const scrollRef = useRef<ScrollView>(null);

  const totalSteps = QUIZ_STEPS.length;
  const currentStep = QUIZ_STEPS[step];

  const handleToggle = (field: string, value: string) => {
    const current = (answers[field] as string[]) || [];
    const updated = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    setAnswers({ ...answers, [field]: updated });
  };

  const handleSingle = (field: string, value: string) => {
    setAnswers({ ...answers, [field]: value });
  };

  const handleNext = () => {
    if (step < totalSteps - 1) {
      setStep(step + 1);
      scrollRef.current?.scrollTo({ y: 0, animated: false });
    } else {
      handleFinish();
    }
  };

  const handleBack = () => {
    if (step > 0) {
      setStep(step - 1);
      scrollRef.current?.scrollTo({ y: 0, animated: false });
    } else {
      router.back();
    }
  };

  const handleFinish = () => {
    const impression = (answers.desiredImpression as string[]) || [];
    completeQuiz({
      favoriteNotes: (answers.favoriteNotes as string[]) || [],
      dislikedNotes: (answers.dislikedNotes as string[]) || [],
      favoriteAccords: (answers.favoriteAccords as string[]) || [],
      preferredStrength: (answers.preferredStrength as string) as UserProfile['preferredStrength'],
      preferredProjection: (answers.preferredProjection as string) as UserProfile['preferredProjection'],
      dayNightPreference: (answers.dayNightPreference as string) as UserProfile['dayNightPreference'],
      desiredImpression: impression.join(', '),
      adventurousness: (answers.adventurousness as string) as UserProfile['adventurousness'],
    });
    Alert.alert('Profile complete', 'Your fragrance profile has been updated. Xander will now give you even better recommendations.', [
      { text: 'Great', onPress: () => router.replace('/(tabs)') },
    ]);
  };

  const canProceed = () => {
    const val = answers[currentStep.field];
    if (currentStep.type === 'multi') {
      return (val as string[])?.length > 0;
    }
    return val !== undefined && val !== '';
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <LinearGradient colors={[colors.background, colors.purple[900], colors.background]} style={styles.background} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.closeButton} onPress={handleBack} activeOpacity={0.7}>
          <X size={22} color={colors.text.secondary} />
        </TouchableOpacity>
        <View style={styles.progressContainer}>
          {Array.from({ length: totalSteps }).map((_, i) => (
            <View key={i} style={[styles.progressDot, i <= step && styles.progressDotActive]} />
          ))}
        </View>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView ref={scrollRef} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.stepIndicator}>
          <Text style={styles.stepText}>Step {step + 1} of {totalSteps}</Text>
        </View>

        <Text style={styles.stepTitle}>{currentStep.title}</Text>
        {currentStep.hint && <Text style={styles.stepHint}>{currentStep.hint}</Text>}

        <View style={styles.optionsContainer}>
          {currentStep.type === 'multi'
            ? (currentStep.options as string[]).map((option) => {
                const selected = ((answers[currentStep.field] as string[]) || []).includes(option);
                return (
                  <TouchableOpacity
                    key={option}
                    style={[styles.chip, selected && styles.chipSelected]}
                    onPress={() => handleToggle(currentStep.field, option)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{option}</Text>
                  </TouchableOpacity>
                );
              })
            : (currentStep.options as QuizOption[]).map((option) => {
                const selected = answers[currentStep.field] === option.value;
                return (
                  <TouchableOpacity
                    key={option.value}
                    style={[styles.optionCard, selected && styles.optionCardSelected]}
                    onPress={() => handleSingle(currentStep.field, option.value)}
                    activeOpacity={0.8}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.optionLabel, selected && styles.optionLabelSelected]}>{option.label}</Text>
                      <Text style={styles.optionDesc}>{option.desc}</Text>
                    </View>
                    {selected && (
                      <View style={styles.checkmark}>
                        <Check size={18} color={colors.gold[400]} />
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
        </View>
      </ScrollView>

      {/* Bottom nav */}
      <View style={styles.navContainer}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Text style={styles.backText}>{step === 0 ? 'Cancel' : 'Back'}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.nextButton, !canProceed() && styles.nextButtonDisabled]}
          onPress={handleNext}
          disabled={!canProceed()}
          activeOpacity={0.8}
        >
          <Text style={styles.nextText}>{step === totalSteps - 1 ? 'Complete' : 'Continue'}</Text>
          {step === totalSteps - 1 ? <Sparkles size={18} color={colors.text.onPurple} /> : <ChevronRight size={20} color={colors.text.onPurple} />}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  background: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: spacing[4], paddingTop: spacing[2] },
  closeButton: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  progressContainer: { flexDirection: 'row', gap: 5, flex: 1, justifyContent: 'center' },
  progressDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.border },
  progressDotActive: { backgroundColor: colors.gold[400], width: 20 },
  scrollContent: { padding: spacing[6], paddingTop: spacing[2] },
  stepIndicator: { marginBottom: spacing[3] },
  stepText: { fontFamily: fonts.sans.semibold, fontSize: fontSizes.xs, color: colors.gold[400], textTransform: 'uppercase', letterSpacing: 0.8 },
  stepTitle: { fontFamily: fonts.serif.semibold, fontSize: fontSizes['2xl'], color: colors.text.primary, marginBottom: spacing[2], lineHeight: fontSizes['2xl'] * 1.25 },
  stepHint: { fontFamily: fonts.sans.regular, fontSize: fontSizes.sm, color: colors.text.tertiary, marginBottom: spacing[5] },
  optionsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2], paddingBottom: spacing[8] },
  chip: { paddingHorizontal: spacing[4], paddingVertical: spacing[3], backgroundColor: colors.surface, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.border },
  chipSelected: { borderColor: colors.purple[400], backgroundColor: colors.purple[900] },
  chipText: { fontFamily: fonts.sans.medium, fontSize: fontSizes.sm, color: colors.text.secondary },
  chipTextSelected: { color: colors.purple[100] },
  optionCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: spacing[4], backgroundColor: colors.surface, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.border, width: '100%', marginBottom: spacing[3] },
  optionCardSelected: { borderColor: colors.gold[400], backgroundColor: 'rgba(245, 184, 60, 0.06)' },
  optionLabel: { fontFamily: fonts.sans.semibold, fontSize: fontSizes.base, color: colors.text.primary, marginBottom: 2 },
  optionLabelSelected: { color: colors.gold[400] },
  optionDesc: { fontFamily: fonts.sans.regular, fontSize: fontSizes.sm, color: colors.text.tertiary },
  checkmark: { width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(245, 184, 60, 0.12)', alignItems: 'center', justifyContent: 'center' },
  navContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing[6], gap: spacing[4] },
  backButton: { paddingVertical: spacing[3], paddingHorizontal: spacing[4] },
  backText: { fontFamily: fonts.sans.medium, fontSize: fontSizes.base, color: colors.text.tertiary },
  nextButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing[2], paddingVertical: spacing[4], backgroundColor: colors.purple[500], borderRadius: radii.lg, ...shadows.md },
  nextButtonDisabled: { opacity: 0.4 },
  nextText: { fontFamily: fonts.sans.semibold, fontSize: fontSizes.base, color: colors.text.onPurple },
});
