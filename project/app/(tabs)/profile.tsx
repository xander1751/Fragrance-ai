import React from 'react';
import { View, StyleSheet, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Sparkles, Settings, Crown, Clock, Star, Heart, BarChart3, ChevronRight, LogOut } from 'lucide-react-native';
import { router } from 'expo-router';
import { useApp } from '@/store/AppContext';
import { GlassCard } from '@/components/GlassCard';
import { colors, fonts, fontSizes, radii, spacing, shadows } from '@/theme';

const KNOWLEDGE_LABELS: Record<string, string> = {
  new: 'New to fragrances',
  basics: 'Know the basics',
  quite_a_lot: 'Know quite a lot',
  enthusiast: 'Fragrance enthusiast',
  expert: 'Fragrance expert',
};

const BUDGET_LABELS: Record<string, string> = {
  'under-30': 'Under £30',
  '30-60': '£30–£60',
  '60-100': '£60–£100',
  '100-200': '£100–£200',
  '200+': '£200+',
};

export default function ProfileScreen() {
  const { profile, collection, ratings, clearChat } = useApp();

  const handleClearChat = () => {
    Alert.alert('Clear conversation', 'Clear all your Xander chat history?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: () => clearChat() },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete account',
      'This will permanently delete your profile, collection, and chat history. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            if (typeof window !== 'undefined') {
              window.localStorage.removeItem('fragrance_ai_state_v1');
            }
            router.replace('/onboarding');
          },
        },
      ]
    );
  };

  const ratedCount = Object.keys(ratings).length;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
        </View>

        {/* Profile card */}
        <GlassCard style={styles.profileCard} gradient>
          <View style={styles.profileHeader}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{profile.name?.charAt(0) || '?'}</Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{profile.name || 'Fragrance Lover'}</Text>
              <Text style={styles.profileLevel}>{KNOWLEDGE_LABELS[profile.knowledgeLevel] || 'New to fragrances'}</Text>
            </View>
          </View>

          <View style={styles.profileStats}>
            <View style={styles.profileStat}>
              <Text style={styles.profileStatValue}>{collection.length}</Text>
              <Text style={styles.profileStatLabel}>Owned</Text>
            </View>
            <View style={styles.profileStatDivider} />
            <View style={styles.profileStat}>
              <Text style={styles.profileStatValue}>{ratedCount}</Text>
              <Text style={styles.profileStatLabel}>Rated</Text>
            </View>
            <View style={styles.profileStatDivider} />
            <View style={styles.profileStat}>
              <Text style={styles.profileStatValue}>{profile.hasCompletedQuiz ? 'Yes' : 'No'}</Text>
              <Text style={styles.profileStatLabel}>Quiz</Text>
            </View>
          </View>
        </GlassCard>

        {/* Premium card */}
        <TouchableOpacity activeOpacity={0.9} onPress={() => {}}>
          <LinearGradient
            colors={[colors.purple[800], colors.purple[600]]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.premiumCard}
          >
            <View style={styles.premiumHeader}>
              <View style={styles.premiumIconContainer}>
                <Crown size={22} color={colors.gold[400]} />
              </View>
              <View style={styles.premiumInfo}>
                <Text style={styles.premiumTitle}>Fragrance AI Premium</Text>
                <Text style={styles.premiumDesc}>Unlock unlimited Xander, image analysis & more</Text>
              </View>
              <ChevronRight size={20} color={colors.gold[400]} />
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Preferences</Text>
          <GlassCard style={styles.preferencesCard}>
            <PreferenceRow
              icon={<Crown size={16} color={colors.gold[400]} />}
              label="Budget"
              value={BUDGET_LABELS[profile.budget] || '£30–£60'}
            />
            <Divider />
            <PreferenceRow
              icon={<Star size={16} color={colors.gold[400]} />}
              label="Knowledge Level"
              value={KNOWLEDGE_LABELS[profile.knowledgeLevel] || 'New'}
            />
            <Divider />
            <PreferenceRow
              icon={<Heart size={16} color={colors.purple[300]} />}
              label="Favourite Notes"
              value={profile.favoriteNotes.length > 0 ? profile.favoriteNotes.join(', ') : 'Not set'}
            />
            <Divider />
            <PreferenceRow
              icon={<BarChart3 size={16} color={colors.purple[300]} />}
              label="Preferred Strength"
              value={profile.preferredStrength.charAt(0).toUpperCase() + profile.preferredStrength.slice(1)}
            />
            <Divider />
            <PreferenceRow
              icon={<Clock size={16} color={colors.purple[300]} />}
              label="Day/Night"
              value={profile.dayNightPreference}
            />
          </GlassCard>
        </View>

        {/* Quiz CTA */}
        {!profile.hasCompletedQuiz && (
          <View style={styles.section}>
            <TouchableOpacity activeOpacity={0.9} onPress={() => router.push('/quiz')}>
              <GlassCard style={styles.quizCta} gradient>
                <View style={styles.quizCtaHeader}>
                  <Sparkles size={20} color={colors.gold[400]} />
                  <View style={styles.quizCtaInfo}>
                    <Text style={styles.quizCtaTitle}>The Fragrance Shopping Quiz</Text>
                    <Text style={styles.quizCtaDesc}>
                      Take our comprehensive quiz to build your personal fragrance profile and get better recommendations
                    </Text>
                  </View>
                </View>
                <View style={styles.quizCtaButton}>
                  <Text style={styles.quizCtaButtonText}>Take the quiz</Text>
                  <ChevronRight size={16} color={colors.gold[400]} />
                </View>
              </GlassCard>
            </TouchableOpacity>
          </View>
        )}

        {/* Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          <GlassCard style={styles.settingsCard}>
            <SettingsRow
              icon={<Settings size={16} color={colors.text.tertiary} />}
              label="App Settings"
              onPress={() => {}}
            />
            <Divider />
            <SettingsRow
              icon={<Sparkles size={16} color={colors.text.tertiary} />}
              label="Clear Chat History"
              onPress={handleClearChat}
            />
            <Divider />
            <SettingsRow
              icon={<LogOut size={16} color={colors.error} />}
              label="Delete Account"
              onPress={handleDeleteAccount}
              destructive
            />
          </GlassCard>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function PreferenceRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <View style={styles.prefRow}>
      {icon}
      <Text style={styles.prefLabel}>{label}</Text>
      <Text style={styles.prefValue} numberOfLines={1}>{value}</Text>
    </View>
  );
}

function SettingsRow({
  icon,
  label,
  onPress,
  destructive,
}: {
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
  destructive?: boolean;
}) {
  return (
    <TouchableOpacity style={styles.settingsRow} onPress={onPress} activeOpacity={0.7}>
      {icon}
      <Text style={[styles.settingsLabel, destructive && styles.settingsLabelDestructive]}>{label}</Text>
      <ChevronRight size={16} color={destructive ? colors.error : colors.text.tertiary} />
    </TouchableOpacity>
  );
}

function Divider() {
  return <View style={styles.divider} />;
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
    marginBottom: spacing[6],
  },
  title: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes['3xl'],
    color: colors.text.primary,
  },
  profileCard: {
    marginBottom: spacing[4],
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
    marginBottom: spacing[5],
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.purple[800],
    borderWidth: 1,
    borderColor: colors.gold[400],
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  avatarText: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes['2xl'],
    color: colors.gold[400],
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontFamily: fonts.serif.semibold,
    fontSize: fontSizes['2xl'],
    color: colors.text.primary,
    marginBottom: 4,
  },
  profileLevel: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.sm,
    color: colors.text.tertiary,
  },
  profileStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  profileStat: {
    alignItems: 'center',
  },
  profileStatValue: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.xl,
    color: colors.gold[400],
  },
  profileStatLabel: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.xs,
    color: colors.text.tertiary,
    marginTop: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  profileStatDivider: {
    width: 1,
    height: 28,
    backgroundColor: colors.border,
  },
  premiumCard: {
    borderRadius: radii.lg,
    padding: spacing[5],
    borderWidth: 1,
    borderColor: colors.borderGold,
    marginBottom: spacing[6],
    ...shadows.gold,
  },
  premiumHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  premiumIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(245, 184, 60, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  premiumInfo: {
    flex: 1,
  },
  premiumTitle: {
    fontFamily: fonts.serif.semibold,
    fontSize: fontSizes.lg,
    color: colors.gold[400],
    marginBottom: 2,
  },
  premiumDesc: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.sm,
    color: colors.text.secondary,
  },
  section: {
    marginBottom: spacing[6],
  },
  sectionTitle: {
    fontFamily: fonts.serif.semibold,
    fontSize: fontSizes.xl,
    color: colors.text.primary,
    marginBottom: spacing[3],
  },
  preferencesCard: {
    padding: 0,
    overflow: 'hidden',
  },
  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    padding: spacing[4],
  },
  prefLabel: {
    flex: 1,
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.sm,
    color: colors.text.secondary,
  },
  prefValue: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.sm,
    color: colors.text.primary,
    maxWidth: 140,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginHorizontal: spacing[4],
  },
  quizCta: {
    borderWidth: 1,
    borderColor: colors.borderGold,
  },
  quizCtaHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[3],
    marginBottom: spacing[4],
  },
  quizCtaInfo: {
    flex: 1,
  },
  quizCtaTitle: {
    fontFamily: fonts.serif.semibold,
    fontSize: fontSizes.lg,
    color: colors.gold[400],
    marginBottom: 4,
  },
  quizCtaDesc: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.sm,
    color: colors.text.secondary,
    lineHeight: fontSizes.sm * 1.5,
  },
  quizCtaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  quizCtaButtonText: {
    fontFamily: fonts.sans.semibold,
    fontSize: fontSizes.sm,
    color: colors.gold[400],
  },
  settingsCard: {
    padding: 0,
    overflow: 'hidden',
  },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    padding: spacing[4],
  },
  settingsLabel: {
    flex: 1,
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.sm,
    color: colors.text.secondary,
  },
  settingsLabelDestructive: {
    color: colors.error,
  },
});
