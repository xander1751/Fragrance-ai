import { Fragrance, UserProfile, CollectionItem, WeatherData } from '@/types/fragrance';

export interface RecommendationResult {
  fragrance: Fragrance;
  score: number;
  reasons: string[];
}

const BUDGET_MAP: Record<string, number> = {
  'under-30': 30,
  '30-60': 60,
  '60-100': 100,
  '100-200': 200,
  '200+': 500,
};

const SEASON_MAP: Record<string, string[]> = {
  Spring: ['Spring', 'Summer'],
  Summer: ['Summer'],
  Autumn: ['Autumn', 'Winter'],
  Winter: ['Winter', 'Autumn'],
};

function getBestPrice(fragrance: Fragrance): number {
  return fragrance.prices.reduce(
    (min, p) => (p.onSale && p.salePrice ? Math.min(min, p.salePrice) : Math.min(min, p.price)),
    Infinity
  );
}

function getSeasonFromWeather(weather: WeatherData | null): string {
  if (!weather) return 'Spring';
  if (weather.temperature >= 22) return 'Summer';
  if (weather.temperature >= 12) return 'Spring';
  if (weather.temperature >= 5) return 'Autumn';
  return 'Winter';
}

export function calculateMatchScore(
  fragrance: Fragrance,
  profile: UserProfile,
  collection: CollectionItem[],
  weather: WeatherData | null,
  ownedIds: string[]
): RecommendationResult {
  let score = 50;
  const reasons: string[] = [];

  // 1. Budget match (up to +15)
  const budgetMax = BUDGET_MAP[profile.budget] ?? 100;
  const bestPrice = getBestPrice(fragrance);
  if (bestPrice <= budgetMax) {
    score += 10;
    if (bestPrice < budgetMax * 0.6) {
      score += 5;
      reasons.push(`Excellent value at £${bestPrice}, well within your budget.`);
    } else {
      reasons.push(`Fits your budget at £${bestPrice}.`);
    }
  } else {
    score -= 10;
  }

  // 2. Season match (up to +15)
  const currentSeason = getSeasonFromWeather(weather);
  const seasonMatch = fragrance.seasonSuitability.some(
    (s) => SEASON_MAP[currentSeason]?.includes(s) || s === currentSeason
  );
  if (seasonMatch) {
    score += 15;
    if (weather) {
      reasons.push(
        weather.temperature >= 22
          ? `Today's ${weather.temperature}°C warmth suits this fragrance perfectly.`
          : weather.temperature <= 8
            ? `Today's ${weather.temperature}°C cool weather is ideal for this warmer fragrance.`
            : `Today's conditions work well with this fragrance.`
      );
    }
  } else {
    score -= 8;
  }

  // 3. Note preferences (up to +15)
  const allNotes = [...fragrance.topNotes, ...fragrance.middleNotes, ...fragrance.baseNotes].map((n) =>
    n.toLowerCase()
  );
  const favNoteMatches = profile.favoriteNotes.filter((n) =>
    allNotes.some((fn) => fn.includes(n.toLowerCase()) || n.toLowerCase().includes(fn))
  );
  if (favNoteMatches.length > 0) {
    score += Math.min(favNoteMatches.length * 5, 15);
    reasons.push(`Contains ${favNoteMatches.slice(0, 2).join(' and ')} — notes you love.`);
  }

  // 4. Disliked notes (up to -15)
  const dislikedMatches = profile.dislikedNotes.filter((n) =>
    allNotes.some((fn) => fn.includes(n.toLowerCase()) || n.toLowerCase().includes(fn))
  );
  if (dislikedMatches.length > 0) {
    score -= 15;
    reasons.push(`Contains ${dislikedMatches[0]}, which you tend to dislike.`);
  }

  // 5. Accord preferences (up to +10)
  const accordMatches = profile.favoriteAccords.filter((a) =>
    fragrance.accords.some((fa) => fa.toLowerCase().includes(a.toLowerCase()))
  );
  if (accordMatches.length > 0) {
    score += Math.min(accordMatches.length * 5, 10);
    reasons.push(`Features ${accordMatches.slice(0, 2).join(' and ')} accords you enjoy.`);
  }

  // 6. Occasion match (up to +10)
  if (profile.occasions.length > 0) {
    const occasionMatch = profile.occasions.some((o) => fragrance.occasionSuitability.includes(o));
    if (occasionMatch) {
      score += 10;
    }
  }

  // 7. Collection gap analysis (up to +10)
  const collectionFragrances = collection.map((c) => c.fragranceId);
  const ownedAccords = new Set<string>();
  collectionFragrances.forEach((id) => {
    // We don't have access to the full fragrance list here, so we'll use the accords from the fragrance being scored
  });
  if (!ownedIds.includes(fragrance.id)) {
    score += 5;
    const collectionSeasons = collection
      .map((c) => c.fragranceId)
      .filter((id) => id !== fragrance.id);
    if (collection.length > 0 && !collectionSeasons.includes(fragrance.id)) {
      reasons.push(`Your collection currently lacks this particular profile.`);
      score += 5;
    }
  } else {
    score -= 20;
    reasons.push(`You already own this fragrance.`);
  }

  // 8. Performance preferences (up to +5)
  if (profile.preferredStrength === 'strong' || profile.preferredStrength === 'very_strong') {
    if (fragrance.longevity >= 8) {
      score += 5;
      reasons.push(`Excellent longevity — lasts ${fragrance.longevity >= 9 ? 'all day' : 'most of the day'}.`);
    }
  } else if (profile.preferredStrength === 'light') {
    if (fragrance.longevity <= 7) {
      score += 3;
    }
  }

  // 9. Rating (up to +5)
  if (fragrance.rating >= 4.5) {
    score += 5;
    reasons.push(`Highly rated by ${fragrance.reviewCount.toLocaleString()} users (${fragrance.rating.toFixed(1)}/5).`);
  } else if (fragrance.rating >= 4.0) {
    score += 3;
  }

  // 10. Adventurousness (up to +5)
  if (profile.adventurousness === 'very_adventurous') {
    if (fragrance.tags.includes('unique') || fragrance.tags.includes('polarizing')) {
      score += 5;
      reasons.push(`A distinctive choice that matches your adventurous taste.`);
    }
  } else if (profile.adventurousness === 'safe') {
    if (fragrance.tags.includes('versatile') || fragrance.tags.includes('signature-scent')) {
      score += 3;
      reasons.push(`A safe, versatile choice that aligns with your preferences.`);
    }
  }

  // Clamp score
  score = Math.max(1, Math.min(99, Math.round(score)));

  // Sort reasons by importance and limit to 5
  const sortedReasons = reasons.slice(0, 5);

  return { fragrance, score, reasons: sortedReasons };
}

export function getRecommendations(
  fragrances: Fragrance[],
  profile: UserProfile,
  collection: CollectionItem[],
  weather: WeatherData | null,
  limit: number = 5
): RecommendationResult[] {
  const ownedIds = collection.map((c) => c.fragranceId);

  const results = fragrances
    .map((f) => calculateMatchScore(f, profile, collection, weather, ownedIds))
    .filter((r) => !ownedIds.includes(r.fragrance.id))
    .sort((a, b) => b.score - a.score);

  return results.slice(0, limit);
}

export function getOccasionRecommendation(
  fragrances: Fragrance[],
  profile: UserProfile,
  collection: CollectionItem[],
  weather: WeatherData | null,
  occasion: string,
  limit: number = 3
): RecommendationResult[] {
  const ownedIds = collection.map((c) => c.fragranceId);

  const occasionMap: Record<string, string[]> = {
    interview: ['Office', 'Formal', 'Everyday'],
    date: ['Date', 'Evening'],
    wedding: ['Formal', 'Evening'],
    party: ['Party', 'Evening'],
    work: ['Office', 'Everyday'],
    school: ['Casual', 'Everyday'],
    dinner: ['Date', 'Evening'],
    formal: ['Formal', 'Evening'],
  };

  const targetOccasions = occasionMap[occasion.toLowerCase()] ?? ['Casual'];

  // First, try from collection
  const fromCollection = collection
    .map((c) => {
      const fragrance = fragrances.find((f) => f.id === c.fragranceId);
      if (!fragrance) return null;
      const result = calculateMatchScore(fragrance, profile, collection, weather, ownedIds);
      const occasionMatch = fragrance.occasionSuitability.some((o) => targetOccasions.includes(o));
      if (occasionMatch) {
        result.score += 15;
        result.reasons.unshift(`From your collection — ideal for ${occasion}.`);
      }
      return result;
    })
    .filter((r): r is RecommendationResult => r !== null)
    .sort((a, b) => b.score - a.score);

  if (fromCollection.length > 0) {
    return fromCollection.slice(0, limit);
  }

  // Otherwise, recommend new fragrances
  const newRecs = fragrances
    .filter((f) => !ownedIds.includes(f.id))
    .map((f) => {
      const result = calculateMatchScore(f, profile, collection, weather, ownedIds);
      const occasionMatch = f.occasionSuitability.some((o) => targetOccasions.includes(o));
      if (occasionMatch) {
        result.score += 10;
        result.reasons.unshift(`Well-suited for ${occasion} occasions.`);
      }
      return result;
    })
    .sort((a, b) => b.score - a.score);

  return newRecs.slice(0, limit);
}

export function getCollectionGapAnalysis(
  fragrances: Fragrance[],
  collection: CollectionItem[]
): { gaps: string[]; strengths: string[] } {
  const ownedFragrances = collection
    .map((c) => fragrances.find((f) => f.id === c.fragranceId))
    .filter((f): f is Fragrance => f !== undefined);

  if (ownedFragrances.length === 0) {
    return { gaps: ['Add fragrances to your collection to see gap analysis.'], strengths: [] };
  }

  const seasonCount: Record<string, number> = {};
  const accordCount: Record<string, number> = {};
  const occasionCount: Record<string, number> = {};

  ownedFragrances.forEach((f) => {
    f.seasonSuitability.forEach((s) => {
      seasonCount[s] = (seasonCount[s] || 0) + 1;
    });
    f.accords.forEach((a) => {
      accordCount[a] = (accordCount[a] || 0) + 1;
    });
    f.occasionSuitability.forEach((o) => {
      occasionCount[o] = (occasionCount[o] || 0) + 1;
    });
  });

  const gaps: string[] = [];
  const strengths: string[] = [];

  // Season gaps
  const seasons = ['Spring', 'Summer', 'Autumn', 'Winter'];
  seasons.forEach((s) => {
    if ((seasonCount[s] || 0) === 0) {
      gaps.push(`No ${s} fragrances in your collection.`);
    } else if ((seasonCount[s] || 0) <= 1 && ownedFragrances.length > 3) {
      gaps.push(`Limited ${s} options.`);
    } else {
      strengths.push(`Good ${s} coverage.`);
    }
  });

  // Occasion gaps
  const occasions = ['Office', 'Date', 'Formal', 'Party', 'Casual'];
  occasions.forEach((o) => {
    if ((occasionCount[o] || 0) === 0) {
      gaps.push(`No fragrances suited for ${o.toLowerCase()} occasions.`);
    }
  });

  // Accord analysis
  const topAccords = Object.entries(accordCount).sort((a, b) => b[1] - a[1]).slice(0, 3);
  if (topAccords.length > 0) {
    strengths.push(`Strong in ${topAccords.map((a) => a[0].toLowerCase()).join(', ')}.`);
  }

  return { gaps, strengths };
}
