import { Fragrance, UserProfile, CollectionItem, WeatherData, ChatMessage } from '@/types/fragrance';
import {
  RecommendationResult,
  getRecommendations,
  getOccasionRecommendation,
  getCollectionGapAnalysis,
} from '@/utils/recommendationEngine';
import { getWeatherContext, shouldFavorLightFragrances, shouldFavorWarmFragrances } from '@/utils/weatherService';

const OCCASION_KEYWORDS: Record<string, string[]> = {
  interview: ['interview', 'job', 'meeting', 'presentation'],
  date: ['date', 'romantic', 'girlfriend', 'boyfriend', 'partner'],
  wedding: ['wedding', 'bride', 'groom', 'marriage'],
  party: ['party', 'club', 'night out', 'nightout'],
  work: ['work', 'office', 'professional'],
  school: ['school', 'college', 'university', 'class'],
  dinner: ['dinner', 'restaurant', 'meal'],
  formal: ['formal', 'black tie', 'gala', 'event'],
  fishing: ['fishing', 'outdoor', 'hiking'],
};

const INTENT_KEYWORDS = {
  today: ['today', 'right now', 'tonight', 'this morning'],
  buy: ['buy', 'purchase', 'shop', 'spend', 'budget', 'under £', 'cheap', 'affordable'],
  missing: ['missing', 'gap', 'lack', 'need', 'complete', 'collection'],
  similar: ['similar', 'like', 'alternative', 'clone', 'closest'],
  expensive: ['expensive', 'luxury', 'premium', 'designer', 'niche', 'high end'],
  summer: ['summer', 'hot', 'warm weather', 'heat'],
  winter: ['winter', 'cold', 'cool weather'],
  dateNight: ['date', 'romantic', 'seductive'],
};

function detectOccasion(text: string): string | null {
  const lower = text.toLowerCase();
  for (const [occasion, keywords] of Object.entries(OCCASION_KEYWORDS)) {
    if (keywords.some((kw) => lower.includes(kw))) return occasion;
  }
  return null;
}

function detectIntent(text: string): string[] {
  const lower = text.toLowerCase();
  const intents: string[] = [];
  for (const [intent, keywords] of Object.entries(INTENT_KEYWORDS)) {
    if (keywords.some((kw) => lower.includes(kw))) intents.push(intent);
  }
  return intents;
}

function formatPrice(fragrance: Fragrance): string {
  const bestPrice = fragrance.prices.reduce(
    (min, p) => (p.onSale && p.salePrice ? Math.min(min, p.salePrice) : Math.min(min, p.price)),
    Infinity
  );
  const onSale = fragrance.prices.some((p) => p.onSale);
  const bestRetailer = fragrance.prices.reduce(
    (best, p) => {
      const price = p.onSale && p.salePrice ? p.salePrice : p.price;
      const bestPrice = best.onSale && best.salePrice ? best.salePrice : best.price;
      return price < bestPrice ? p : best;
    },
    fragrance.prices[0]
  );
  if (onSale) {
    return `£${bestPrice} (on sale at ${bestRetailer.retailer})`;
  }
  return `£${bestPrice} at ${bestRetailer.retailer}`;
}

function getGreeting(weather: WeatherData | null, profile: UserProfile): string {
  const hour = new Date().getHours();
  let timeGreeting = 'Hello';
  if (hour < 12) timeGreeting = 'Good morning';
  else if (hour < 18) timeGreeting = 'Good afternoon';
  else timeGreeting = 'Good evening';

  if (profile.name) {
    return `${timeGreeting}, ${profile.name}.`;
  }
  return `${timeGreeting}.`;
}

function buildRecommendationResponse(
  recs: RecommendationResult[],
  weather: WeatherData | null,
  fromCollection: boolean
): string {
  if (recs.length === 0) {
    return "I'd be happy to help, but I need a bit more information about your preferences to give you the best recommendation. Could you tell me what kind of fragrance you're drawn to — perhaps a note you enjoy or an occasion you're shopping for?";
  }

  const top = recs[0];
  let response = '';

  if (fromCollection) {
    response += `Absolutely. Based on what you already own, I'd go with **${top.fragrance.name}** by ${top.fragrance.brand}.\n\n`;
  } else {
    response += `I'd recommend **${top.fragrance.name}** by ${top.fragrance.brand}.\n\n`;
  }

  response += `${top.fragrance.description}\n\n`;

  if (weather) {
    response += `**Today's conditions:** ${weather.temperature}°C, ${weather.condition}\n`;
    response += `${getWeatherContext(weather)}\n\n`;
  }

  response += `**Your match: ${top.score}%**\n\n`;
  response += `**Why it works for you:**\n`;
  top.reasons.forEach((reason) => {
    response += `• ${reason}\n`;
  });

  if (!fromCollection) {
    response += `\n**Current UK price:** ${formatPrice(top.fragrance)}\n`;
  }

  if (recs.length > 1) {
    response += `\n**If you'd like alternatives:**\n`;
    recs.slice(1, 3).forEach((rec, i) => {
      response += `${i + 1}. ${rec.fragrance.name} by ${rec.fragrance.brand} — ${rec.score}% match\n`;
    });
  }

  return response;
}

export function generateXanderResponse(
  userMessage: string,
  profile: UserProfile,
  collection: CollectionItem[],
  fragrances: Fragrance[],
  weather: WeatherData | null
): { text: string; recommendations?: string[] } {
  const occasion = detectOccasion(userMessage);
  const intents = detectIntent(userMessage);
  const lower = userMessage.toLowerCase();

  // Greeting
  if (lower.match(/^(hi|hello|hey|good morning|good afternoon|good evening|yo)\b/)) {
    const greeting = getGreeting(weather, profile);
    const collectionCount = collection.length;
    let response = `${greeting} I'm Xander, your personal fragrance consultant. `;
    if (collectionCount > 0) {
      response += `I see you have ${collectionCount} fragrance${collectionCount > 1 ? 's' : ''} in your collection. `;
    }
    response += `How can I help you today? You can ask me for recommendations, tell me about an occasion you need a fragrance for, or ask about specific notes and styles.`;
    return { text: response };
  }

  // "What should I wear today?"
  if (intents.includes('today') || lower.includes('wear today') || lower.includes('wear tonight')) {
    const recs = getRecommendations(fragrances, profile, collection, weather, 3);
    // First check collection
    const ownedRecs = getOccasionRecommendation(fragrances, profile, collection, weather, 'today', 3);
    if (ownedRecs.length > 0 && collection.length > 0) {
      return {
        text: buildRecommendationResponse(ownedRecs, weather, true),
        recommendations: ownedRecs.map((r) => r.fragrance.id),
      };
    }
    return {
      text: buildRecommendationResponse(recs, weather, false),
      recommendations: recs.map((r) => r.fragrance.id),
    };
  }

  // Occasion-based
  if (occasion) {
    const recs = getOccasionRecommendation(fragrances, profile, collection, weather, occasion, 3);
    const fromCollection = collection.some((c) =>
      recs.some((r) => r.fragrance.id === c.fragranceId)
    );
    return {
      text: buildRecommendationResponse(recs, weather, fromCollection),
      recommendations: recs.map((r) => r.fragrance.id),
    };
  }

  // "What am I missing?"
  if (intents.includes('missing') || lower.includes('gap') || lower.includes('what do i need')) {
    const analysis = getCollectionGapAnalysis(fragrances, collection);
    let response = `Let me analyse your collection.\n\n`;

    if (collection.length === 0) {
      response += `You don't have any fragrances in your collection yet. I'd recommend starting with a versatile signature scent — something that works across multiple occasions. Would you like me to suggest a few options?`;
      return { text: response };
    }

    if (analysis.strengths.length > 0) {
      response += `**Your collection strengths:**\n`;
      analysis.strengths.forEach((s) => (response += `• ${s}\n`));
      response += `\n`;
    }

    if (analysis.gaps.length > 0) {
      response += `**Areas to consider:**\n`;
      analysis.gaps.forEach((g) => (response += `• ${g}\n`));
      response += `\n`;
      const recs = getRecommendations(fragrances, profile, collection, weather, 3);
      if (recs.length > 0) {
        response += `**To fill these gaps, I'd suggest:**\n`;
        recs.slice(0, 3).forEach((rec) => {
          response += `• ${rec.fragrance.name} by ${rec.fragrance.brand} — ${rec.score}% match at ${formatPrice(rec.fragrance)}\n`;
        });
        return { text: response, recommendations: recs.map((r) => r.fragrance.id) };
      }
    }

    response += `Your collection looks well-rounded. If you'd like to explore something new, just let me know what you're in the mood for.`;
    return { text: response };
  }

  // Budget / "find me something under £X"
  if (intents.includes('buy') || lower.includes('under £') || lower.includes('budget')) {
    const priceMatch = lower.match(/£(\d+)/);
    const maxPrice = priceMatch ? parseInt(priceMatch[1]) : 60;

    const affordable = fragrances
      .filter((f) => {
        const best = f.prices.reduce(
          (min, p) => (p.onSale && p.salePrice ? Math.min(min, p.salePrice) : Math.min(min, p.price)),
          Infinity
        );
        return best <= maxPrice;
      })
      .map((f) => {
        const result = getRecommendations([f], profile, collection, weather, 1)[0];
        return result;
      })
      .filter((r): r is RecommendationResult => r !== undefined)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    if (affordable.length === 0) {
      return {
        text: `I couldn't find any fragrances under £${maxPrice} in the current database. However, the fragrance market has excellent budget options — would you like me to broaden the search slightly, or tell me what style you're after?`,
      };
    }

    let response = `Here are my top picks under £${maxPrice}:\n\n`;
    affordable.forEach((rec, i) => {
      response += `**${i + 1}. ${rec.fragrance.name}** by ${rec.fragrance.brand}\n`;
      response += `${formatPrice(rec.fragrance)} — ${rec.score}% match\n`;
      response += `${rec.fragrance.accords.join(', ')}\n\n`;
    });

    response += `Would you like more details on any of these?`;
    return { text: response, recommendations: affordable.map((r) => r.fragrance.id) };
  }

  // "Something expensive/luxury"
  if (intents.includes('expensive') || lower.includes('expensive') || lower.includes('luxury')) {
    const luxury = fragrances
      .filter((f) => f.averagePrice >= 100)
      .map((f) => getRecommendations([f], profile, collection, weather, 1)[0])
      .filter((r): r is RecommendationResult => r !== undefined)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    let response = `If you're looking for something truly special, these are my top luxury recommendations:\n\n`;
    luxury.forEach((rec, i) => {
      response += `**${i + 1}. ${rec.fragrance.name}** by ${rec.fragrance.brand}\n`;
      response += `${formatPrice(rec.fragrance)} — ${rec.score}% match\n`;
      response += `${rec.fragrance.description}\n\n`;
    });
    return { text: response, recommendations: luxury.map((r) => r.fragrance.id) };
  }

  // Similar fragrances
  if (intents.includes('similar') || lower.includes('like ')) {
    // Try to find the fragrance they're referencing
    const mentionedFragrance = fragrances.find((f) => {
      const lowerMsg = lower;
      return (
        lowerMsg.includes(f.name.toLowerCase()) ||
        lowerMsg.includes(f.brand.toLowerCase())
      );
    });

    if (mentionedFragrance) {
      const similar = mentionedFragrance.similarFragranceIds
        .map((id) => fragrances.find((f) => f.id === id))
        .filter((f): f is Fragrance => f !== undefined)
        .map((f) => getRecommendations([f], profile, collection, weather, 1)[0])
        .filter((r): r is RecommendationResult => r !== undefined);

      if (similar.length > 0) {
        let response = `If you enjoy **${mentionedFragrance.name}** by ${mentionedFragrance.brand}, you might also like:\n\n`;
        similar.forEach((rec, i) => {
          response += `**${i + 1}. ${rec.fragrance.name}** by ${rec.fragrance.brand}\n`;
          response += `${formatPrice(rec.fragrance)} — ${rec.score}% match\n`;
          response += `${rec.fragrance.accords.join(', ')}\n\n`;
        });

        // Check if they want something specific (e.g. "sweeter")
        if (lower.includes('sweeter') || lower.includes('sweat')) {
          response += `For something sweeter specifically, I'd lean toward ${similar[0]?.fragrance.name} — its ${similar[0]?.fragrance.accords.filter((a) => a === 'Sweet' || a === 'Vanilla').join(' and ')} character gives it a sweeter profile than ${mentionedFragrance.name}.`;
        }

        return { text: response, recommendations: similar.map((r) => r.fragrance.id) };
      }
    }
  }

  // Summer fragrances
  if (intents.includes('summer') || lower.includes('summer') || lower.includes('hot weather')) {
    const summerRecs = fragrances
      .filter((f) => f.seasonSuitability.includes('Summer'))
      .map((f) => getRecommendations([f], profile, collection, weather, 1)[0])
      .filter((r): r is RecommendationResult => r !== undefined)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    let response = `For warm summer weather, I'd recommend something fresh and light. Here are my top picks:\n\n`;
    summerRecs.forEach((rec, i) => {
      response += `**${i + 1}. ${rec.fragrance.name}** by ${rec.fragrance.brand}\n`;
      response += `${formatPrice(rec.fragrance)} — ${rec.score}% match\n`;
      response += `${rec.fragrance.accords.join(', ')}\n\n`;
    });
    return { text: response, recommendations: summerRecs.map((r) => r.fragrance.id) };
  }

  // Winter fragrances
  if (intents.includes('winter') || lower.includes('winter') || lower.includes('cold weather')) {
    const winterRecs = fragrances
      .filter((f) => f.seasonSuitability.includes('Winter'))
      .map((f) => getRecommendations([f], profile, collection, weather, 1)[0])
      .filter((r): r is RecommendationResult => r !== undefined)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    let response = `For cold winter weather, I'd recommend something warm and rich. Here are my top picks:\n\n`;
    winterRecs.forEach((rec, i) => {
      response += `**${i + 1}. ${rec.fragrance.name}** by ${rec.fragrance.brand}\n`;
      response += `${formatPrice(rec.fragrance)} — ${rec.score}% match\n`;
      response += `${rec.fragrance.accords.join(', ')}\n\n`;
    });
    return { text: response, recommendations: winterRecs.map((r) => r.fragrance.id) };
  }

  // Default: general recommendations
  const recs = getRecommendations(fragrances, profile, collection, weather, 3);
  if (recs.length > 0) {
    let response = `I'd be delighted to help. Based on your profile`;
    if (weather) {
      response += ` and today's ${weather.temperature}°C ${weather.condition.toLowerCase()} conditions`;
    }
    response += `, here are my recommendations:\n\n`;
    recs.forEach((rec, i) => {
      response += `**${i + 1}. ${rec.fragrance.name}** by ${rec.fragrance.brand}\n`;
      response += `${formatPrice(rec.fragrance)} — ${rec.score}% match\n`;
      if (rec.reasons.length > 0) {
        response += `${rec.reasons[0]}\n`;
      }
      response += `\n`;
    });
    response += `Would you like more details on any of these, or shall I narrow it down based on a specific occasion or budget?`;
    return { text: response, recommendations: recs.map((r) => r.fragrance.id) };
  }

  return {
    text: "I'd be happy to help you find the perfect fragrance. Could you tell me a bit more about what you're looking for — perhaps an occasion, a budget, or notes you particularly enjoy?",
  };
}

export const XANDER_WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'xander',
  text: "Welcome. I'm Xander, your personal fragrance consultant. I'm here to help you find the perfect fragrance for any occasion, discover new scents, and build a collection you'll love.\n\nFeel free to ask me anything — whether you need a recommendation for today's weather, a specific occasion, or just want to explore. How can I assist you?",
  timestamp: new Date().toISOString(),
};
