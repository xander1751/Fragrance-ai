import { WeatherData, WeatherCondition } from '@/types/fragrance';

// Simulated weather data — in production this would call a real weather API
// The architecture supports swapping in a real API call (OpenWeatherMap, Met Office, etc.)

export function getSimulatedWeather(): WeatherData {
  const now = new Date();
  const hour = now.getHours();
  const isDay = hour >= 6 && hour < 20;

  // Simulate temperature based on season
  const month = now.getMonth();
  let baseTemp = 20;
  if (month >= 5 && month <= 7) baseTemp = 26; // Summer
  else if (month >= 8 && month <= 10) baseTemp = 14; // Autumn
  else if (month >= 11 || month <= 1) baseTemp = 5; // Winter
  else baseTemp = 16; // Spring

  // Add some randomness
  const variance = Math.round((Math.random() - 0.5) * 6);
  const temperature = baseTemp + variance;

  const conditions: WeatherCondition[] = isDay
    ? ['Sunny', 'Clear', 'Cloudy', 'Overcast']
    : ['Clear', 'Cloudy', 'Overcast'];
  const condition = conditions[Math.floor(Math.random() * conditions.length)];

  return {
    temperature,
    condition,
    windSpeed: Math.round(Math.random() * 15 + 3),
    uvIndex: isDay ? Math.round(Math.random() * 8) : 0,
    humidity: Math.round(Math.random() * 30 + 40),
    location: 'United Kingdom',
    isDay,
  };
}

export function getWeatherContext(weather: WeatherData): string {
  const temp = weather.temperature;
  const condition = weather.condition;
  const time = weather.isDay ? 'daytime' : 'evening';

  if (temp >= 25 && (condition === 'Sunny' || condition === 'Clear')) {
    return `Warm ${temp}°C with clear skies — perfect for fresh, light fragrances.`;
  } else if (temp >= 20) {
    return `Pleasant ${temp}°C — versatile conditions that suit most fragrance families.`;
  } else if (temp >= 10) {
    return `Mild ${temp}°C — good for aromatic and woody compositions.`;
  } else if (temp >= 5) {
    return `Cool ${temp}°C — ideal for warmer, spicier fragrances.`;
  } else {
    return `Cold ${temp}°C — perfect for rich, heavy oriental and gourmand fragrances.`;
  }
}

export function shouldFavorLightFragrances(weather: WeatherData): boolean {
  return weather.temperature >= 22 && weather.isDay;
}

export function shouldFavorWarmFragrances(weather: WeatherData): boolean {
  return weather.temperature <= 10;
}
