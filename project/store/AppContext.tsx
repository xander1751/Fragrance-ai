import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Fragrance, UserProfile, CollectionItem, ChatMessage } from '@/types/fragrance';
import { SEED_FRAGRANCES } from '@/data/fragrances';

interface AppContextType {
  fragrances: Fragrance[];
  profile: UserProfile;
  updateProfile: (partial: Partial<UserProfile>) => void;
  completeOnboarding: (partial: Partial<UserProfile>) => void;
  completeQuiz: (partial: Partial<UserProfile>) => void;
  collection: CollectionItem[];
  addToCollection: (item: CollectionItem) => void;
  removeFromCollection: (fragranceId: string) => void;
  isInCollection: (fragranceId: string) => boolean;
  wishlist: string[];
  toggleWishlist: (fragranceId: string) => void;
  isInWishlist: (fragranceId: string) => boolean;
  ratings: Record<string, number>;
  rateFragrance: (fragranceId: string, rating: number) => void;
  chatMessages: ChatMessage[];
  addChatMessage: (message: ChatMessage) => void;
  clearChat: () => void;
  getFragranceById: (id: string) => Fragrance | undefined;
}

const DEFAULT_PROFILE: UserProfile = {
  name: '',
  knowledgeLevel: 'new',
  collectionSize: '0',
  goals: [],
  budget: '30-60',
  seasons: [],
  occasions: [],
  favoriteNotes: [],
  dislikedNotes: [],
  favoriteAccords: [],
  preferredFamilies: [],
  preferredStrength: 'moderate',
  preferredProjection: 'moderate',
  dayNightPreference: 'Both',
  style: '',
  desiredImpression: '',
  adventurousness: 'somewhat_adventurous',
  hasCompletedOnboarding: false,
  hasCompletedQuiz: false,
};

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEY = 'fragrance_ai_state_v1';

interface PersistedState {
  profile: UserProfile;
  collection: CollectionItem[];
  wishlist: string[];
  ratings: Record<string, number>;
  chatMessages: ChatMessage[];
}

function loadState(): Partial<PersistedState> | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveState(state: PersistedState) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const persisted = loadState();

  const [profile, setProfile] = useState<UserProfile>(persisted?.profile ?? DEFAULT_PROFILE);
  const [collection, setCollection] = useState<CollectionItem[]>(persisted?.collection ?? []);
  const [wishlist, setWishlist] = useState<string[]>(persisted?.wishlist ?? []);
  const [ratings, setRatings] = useState<Record<string, number>>(persisted?.ratings ?? {});
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(persisted?.chatMessages ?? []);

  useEffect(() => {
    saveState({ profile, collection, wishlist, ratings, chatMessages });
  }, [profile, collection, wishlist, ratings, chatMessages]);

  const updateProfile = (partial: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...partial }));
  };

  const completeOnboarding = (partial: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...partial, hasCompletedOnboarding: true }));
  };

  const completeQuiz = (partial: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...partial, hasCompletedQuiz: true }));
  };

  const addToCollection = (item: CollectionItem) => {
    setCollection((prev) => {
      const existing = prev.find((c) => c.fragranceId === item.fragranceId);
      if (existing) {
        return prev.map((c) => (c.fragranceId === item.fragranceId ? item : c));
      }
      return [...prev, item];
    });
  };

  const removeFromCollection = (fragranceId: string) => {
    setCollection((prev) => prev.filter((c) => c.fragranceId !== fragranceId));
  };

  const isInCollection = (fragranceId: string) => {
    return collection.some((c) => c.fragranceId === fragranceId);
  };

  const toggleWishlist = (fragranceId: string) => {
    setWishlist((prev) =>
      prev.includes(fragranceId) ? prev.filter((id) => id !== fragranceId) : [...prev, fragranceId]
    );
  };

  const isInWishlist = (fragranceId: string) => wishlist.includes(fragranceId);

  const rateFragrance = (fragranceId: string, rating: number) => {
    setRatings((prev) => ({ ...prev, [fragranceId]: rating }));
  };

  const addChatMessage = (message: ChatMessage) => {
    setChatMessages((prev) => [...prev, message]);
  };

  const clearChat = () => setChatMessages([]);

  const getFragranceById = (id: string) => SEED_FRAGRANCES.find((f) => f.id === id);

  return (
    <AppContext.Provider
      value={{
        fragrances: SEED_FRAGRANCES,
        profile,
        updateProfile,
        completeOnboarding,
        completeQuiz,
        collection,
        addToCollection,
        removeFromCollection,
        isInCollection,
        wishlist,
        toggleWishlist,
        isInWishlist,
        ratings,
        rateFragrance,
        chatMessages,
        addChatMessage,
        clearChat,
        getFragranceById,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
