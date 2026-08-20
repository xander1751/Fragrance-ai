export type FragranceType =
  | 'Eau de Parfum'
  | 'Eau de Toilette'
  | 'Extrait de Parfum'
  | 'Eau de Cologne'
  | 'Parfum'
  | 'Eau Fraîche'
  | 'Eau de Parfum Intense'
  | 'Eau de Toilette Intense'
  | 'Elixir';

export type Season = 'Spring' | 'Summer' | 'Autumn' | 'Winter';
export type Occasion =
  | 'Casual'
  | 'Office'
  | 'Date'
  | 'Evening'
  | 'Formal'
  | 'Party'
  | 'Everyday'
  | 'Workout';
export type DayNight = 'Day' | 'Night' | 'Both';

export interface FragranceNote {
  name: string;
}

export interface FragrancePrice {
  retailer: string;
  size: string;
  price: number;
  onSale: boolean;
  salePrice?: number;
  inStock: boolean;
  url?: string;
}

export interface FragranceReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  text: string;
  verified: boolean;
  source: 'user' | 'professional';
  characteristics: string[];
}

export interface Fragrance {
  id: string;
  name: string;
  brand: string;
  house: string;
  releaseYear: number;
  type: FragranceType;
  concentration: string;
  topNotes: string[];
  middleNotes: string[];
  baseNotes: string[];
  accords: string[];
  olfactoryFamily: string;
  seasonSuitability: Season[];
  occasionSuitability: Occasion[];
  dayNight: DayNight;
  longevity: number; // 1-10
  projection: number; // 1-10
  genderCategory: 'Masculine' | 'Feminine' | 'Unisex';
  prices: FragrancePrice[];
  averagePrice: number;
  rating: number;
  reviewCount: number;
  reviews: FragranceReview[];
  similarFragranceIds: string[];
  availability: 'In Stock' | 'Limited' | 'Discontinued';
  tags: string[];
  description: string;
  imageQuery: string;
  imageUrl?: string;
  matchScore?: number;
  matchReasons?: string[];
}

export interface UserProfile {
  name: string;
  knowledgeLevel: 'new' | 'basics' | 'quite_a_lot' | 'enthusiast' | 'expert';
  collectionSize: '0' | '1-3' | '4-10' | '11-25' | '26-50' | '50+';
  goals: string[];
  budget: 'under-30' | '30-60' | '60-100' | '100-200' | '200+';
  seasons: Season[];
  occasions: Occasion[];
  favoriteNotes: string[];
  dislikedNotes: string[];
  favoriteAccords: string[];
  preferredFamilies: string[];
  preferredStrength: 'light' | 'moderate' | 'strong' | 'very_strong';
  preferredProjection: 'intimate' | 'moderate' | 'bold' | 'room_filling';
  dayNightPreference: DayNight;
  style: string;
  desiredImpression: string;
  adventurousness: 'safe' | 'somewhat_adventurous' | 'very_adventurous';
  hasCompletedOnboarding: boolean;
  hasCompletedQuiz: boolean;
}

export interface CollectionItem {
  fragranceId: string;
  dateAcquired: string;
  personalRating: number;
  notes: string;
  fullBottle: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'xander';
  text: string;
  timestamp: string;
  recommendations?: string[];
}

export type WeatherCondition = 'Sunny' | 'Clear' | 'Cloudy' | 'Rainy' | 'Snowy' | 'Overcast' | 'Windy';

export interface WeatherData {
  temperature: number;
  condition: WeatherCondition;
  windSpeed: number;
  uvIndex: number;
  humidity: number;
  location: string;
  isDay: boolean;
}
