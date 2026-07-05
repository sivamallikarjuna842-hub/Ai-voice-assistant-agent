import { api } from './api';
import type { WeatherData } from '../types';

const MOCK_WEATHER = [
  { temp: 72, condition: 'Sunny', humidity: 45, windSpeed: 8, feelsLike: 70 },
  { temp: 68, condition: 'Partly cloudy', humidity: 55, windSpeed: 12, feelsLike: 65 },
  { temp: 65, condition: 'Cloudy', humidity: 65, windSpeed: 10, feelsLike: 62 },
  { temp: 59, condition: 'Rainy', humidity: 85, windSpeed: 18, feelsLike: 55 },
  { temp: 78, condition: 'Clear', humidity: 40, windSpeed: 5, feelsLike: 76 },
];

const LOCATIONS = ['New York, NY', 'San Francisco, CA', 'London, UK', 'Tokyo, Japan'];

function getWeatherIcon(condition: string): string {
  const icons: Record<string, string> = {
    'Sunny': '☀️', 'Cloudy': '☁️', 'Rainy': '🌧️', 'Snowy': '❄️',
    'Clear': '🌙', 'Partly cloudy': '⛅',
  };
  return icons[condition] || '🌤️';
}

export async function getWeatherData(): Promise<WeatherData> {
  const token = localStorage.getItem('auth_token');
  if (token) {
    try {
      const data = await api.weather.get();
      return data as WeatherData;
    } catch {
      console.warn('Backend unavailable, using mock data');
    }
  }

  await new Promise(r => setTimeout(r, 600));
  const w = MOCK_WEATHER[Math.floor(Math.random() * MOCK_WEATHER.length)];
  const loc = LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)];
  return { ...w, location: loc, icon: getWeatherIcon(w.condition) };
}
