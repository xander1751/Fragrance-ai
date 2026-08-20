import { useState, useRef, useEffect } from 'react';
import { View, StyleSheet, Text, TextInput, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Sparkles, Send, User } from 'lucide-react-native';
import { router } from 'expo-router';
import { useApp } from '@/store/AppContext';
import { colors, fonts, fontSizes, radii, spacing, shadows } from '@/theme';
import { generateXanderResponse, XANDER_WELCOME_MESSAGE } from '@/utils/xanderAI';
import { getSimulatedWeather } from '@/utils/weatherService';
import { ChatMessage } from '@/types/fragrance';

const QUICK_PROMPTS = [
  "What should I wear today?",
  "I have an interview",
  "I'm going on a date",
  "What am I missing from my collection?",
  "Find me something under £40",
  "Something that smells expensive",
];

export default function XanderScreen() {
  const { profile, collection, fragrances, chatMessages, addChatMessage } = useApp();
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const messages = chatMessages.length > 0 ? chatMessages : [XANDER_WELCOME_MESSAGE];

  useEffect(() => {
    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
  }, [messages.length, isTyping]);

  const handleSend = (text: string) => {
    if (!text.trim()) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: text.trim(),
      timestamp: new Date().toISOString(),
    };
    addChatMessage(userMessage);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const weather = getSimulatedWeather();
      const response = generateXanderResponse(text, profile, collection, fragrances, weather);
      const xanderMessage: ChatMessage = {
        id: `xander-${Date.now()}`,
        role: 'xander',
        text: response.text,
        timestamp: new Date().toISOString(),
        recommendations: response.recommendations,
      };
      addChatMessage(xanderMessage);
      setIsTyping(false);
    }, 800 + Math.random() * 600);
  };

  const renderMessage = ({ item }: { item: ChatMessage }) => {
    const isUser = item.role === 'user';

    return (
      <View style={[styles.messageContainer, isUser ? styles.messageUser : styles.messageXander]}>
        {!isUser && (
          <View style={styles.xanderAvatar}>
            <Sparkles size={16} color={colors.gold[400]} />
          </View>
        )}
        <View style={[styles.messageBubble, isUser ? styles.bubbleUser : styles.bubbleXander]}>
          <Text style={[styles.messageText, isUser ? styles.messageTextUser : styles.messageTextXander]}>
            {renderTextWithBold(item.text)}
          </Text>
          {item.recommendations && item.recommendations.length > 0 && (
            <View style={styles.recommendationsContainer}>
              {item.recommendations.slice(0, 2).map((recId) => {
                const fragrance = fragrances.find((f) => f.id === recId);
                if (!fragrance) return null;
                return (
                  <TouchableOpacity
                    key={recId}
                    style={styles.recChip}
                    onPress={() => router.push(`/fragrance/${recId}`)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.recChipBrand}>{fragrance.brand}</Text>
                    <Text style={styles.recChipName}>{fragrance.name}</Text>
                    <Text style={styles.recChipArrow}>View →</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>
        {isUser && (
          <View style={styles.userAvatar}>
            <User size={16} color={colors.text.secondary} />
          </View>
        )}
      </View>
    );
  };

  const renderTextWithBold = (text: string) => {
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <Text key={i} style={styles.boldText}>
            {part.slice(2, -2)}
          </Text>
        );
      }
      return <Text key={i}>{part}</Text>;
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerAvatar}>
          <Sparkles size={22} color={colors.gold[400]} />
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.headerName}>Xander</Text>
          <Text style={styles.headerStatus}>Your fragrance concierge</Text>
        </View>
        <View style={styles.statusDot} />
      </View>

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.messagesList}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={
          isTyping ? (
            <View style={styles.messageContainer}>
              <View style={styles.xanderAvatar}>
                <Sparkles size={16} color={colors.gold[400]} />
              </View>
              <View style={[styles.messageBubble, styles.bubbleXander, styles.typingBubble]}>
                <View style={styles.typingDots}>
                  <AnimatedTypingDots />
                </View>
              </View>
            </View>
          ) : null
        }
      />

      {/* Quick prompts */}
      {messages.length <= 1 && (
        <View style={styles.quickPromptsContainer}>
          <Text style={styles.quickPromptsTitle}>Try asking</Text>
          <View style={styles.quickPrompts}>
            {QUICK_PROMPTS.map((prompt) => (
              <TouchableOpacity
                key={prompt}
                style={styles.quickPrompt}
                onPress={() => handleSend(prompt)}
                activeOpacity={0.8}
              >
                <Text style={styles.quickPromptText}>{prompt}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Input */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.inputContainer}
      >
        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            placeholder="Ask Xander anything..."
            placeholderTextColor={colors.text.tertiary}
            value={input}
            onChangeText={setInput}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={[styles.sendButton, !input.trim() && styles.sendButtonDisabled]}
            onPress={() => handleSend(input)}
            disabled={!input.trim() || isTyping}
            activeOpacity={0.8}
          >
            <Send size={18} color={input.trim() ? colors.text.onPurple : colors.text.tertiary} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function AnimatedTypingDots() {
  const [opacity] = useState([new Animated.Value(0.3), new Animated.Value(0.3), new Animated.Value(0.3)]);

  useEffect(() => {
    const animations = opacity.map((op, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 200),
          Animated.timing(op, { toValue: 1, duration: 400, useNativeDriver: true }),
          Animated.timing(op, { toValue: 0.3, duration: 400, useNativeDriver: true }),
        ])
      )
    );
    animations.forEach((a) => a.start());
    return () => animations.forEach((a) => a.stop());
  }, []);

  return (
    <View style={styles.typingDotsRow}>
      {opacity.map((op, i) => (
        <Animated.View key={i} style={[styles.typingDot, { opacity: op }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing[3],
  },
  headerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.purple[900],
    borderWidth: 1,
    borderColor: colors.gold[400],
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  headerInfo: {
    flex: 1,
  },
  headerName: {
    fontFamily: fonts.serif.semibold,
    fontSize: fontSizes.lg,
    color: colors.text.primary,
  },
  headerStatus: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.xs,
    color: colors.text.tertiary,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.success,
  },
  messagesList: {
    padding: spacing[4],
    gap: spacing[3],
  },
  messageContainer: {
    flexDirection: 'row',
    gap: spacing[2],
    maxWidth: '100%',
  },
  messageUser: {
    justifyContent: 'flex-end',
  },
  messageXander: {
    justifyContent: 'flex-start',
  },
  xanderAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.purple[900],
    borderWidth: 1,
    borderColor: colors.gold[400],
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  userAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  messageBubble: {
    maxWidth: '82%',
    padding: spacing[3],
    borderRadius: radii.lg,
  },
  bubbleUser: {
    backgroundColor: colors.purple[600],
    borderBottomRightRadius: radii.sm,
  },
  bubbleXander: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomLeftRadius: radii.sm,
  },
  messageText: {
    fontSize: fontSizes.sm,
    lineHeight: fontSizes.sm * 1.5,
  },
  messageTextUser: {
    fontFamily: fonts.sans.regular,
    color: colors.text.onPurple,
  },
  messageTextXander: {
    fontFamily: fonts.sans.regular,
    color: colors.text.secondary,
  },
  boldText: {
    fontFamily: fonts.sans.semibold,
    fontWeight: '600',
    color: colors.text.primary,
  },
  recommendationsContainer: {
    marginTop: spacing[3],
    gap: spacing[2],
  },
  recChip: {
    padding: spacing[3],
    backgroundColor: colors.background,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderGold,
  },
  recChipBrand: {
    fontFamily: fonts.sans.semibold,
    fontSize: fontSizes['2xs'],
    color: colors.gold[400],
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  recChipName: {
    fontFamily: fonts.serif.semibold,
    fontSize: fontSizes.base,
    color: colors.text.primary,
    marginBottom: 4,
  },
  recChipArrow: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.xs,
    color: colors.gold[400],
  },
  typingBubble: {
    padding: spacing[4],
  },
  typingDots: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  typingDotsRow: {
    flexDirection: 'row',
    gap: 5,
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.purple[300],
  },
  quickPromptsContainer: {
    padding: spacing[4],
    paddingTop: 0,
  },
  quickPromptsTitle: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.xs,
    color: colors.text.tertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: spacing[2],
  },
  quickPrompts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[2],
  },
  quickPrompt: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  quickPromptText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.sm,
    color: colors.text.secondary,
  },
  inputContainer: {
    padding: spacing[4],
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing[2],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    backgroundColor: colors.surface,
    borderRadius: radii['2xl'],
    borderWidth: 1,
    borderColor: colors.border,
  },
  input: {
    flex: 1,
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.base,
    color: colors.text.primary,
    maxHeight: 100,
    padding: 0,
    paddingVertical: spacing[1],
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.purple[500],
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    ...shadows.sm,
  },
  sendButtonDisabled: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
