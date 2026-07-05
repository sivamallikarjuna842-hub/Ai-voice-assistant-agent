import { config } from '../config.js';

interface WeatherResponse {
  temp: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  feelsLike: number;
  location: string;
  icon: string;
}

const MOCK_WEATHER = [
  { temp: 72, condition: 'Sunny', humidity: 45, windSpeed: 8, feelsLike: 70 },
  { temp: 68, condition: 'Partly cloudy', humidity: 55, windSpeed: 12, feelsLike: 65 },
  { temp: 65, condition: 'Cloudy', humidity: 65, windSpeed: 10, feelsLike: 62 },
  { temp: 59, condition: 'Rainy', humidity: 85, windSpeed: 18, feelsLike: 55 },
  { temp: 45, condition: 'Snowy', humidity: 75, windSpeed: 22, feelsLike: 38 },
  { temp: 78, condition: 'Clear', humidity: 40, windSpeed: 5, feelsLike: 76 },
];

const LOCATIONS = [
  'New York, NY', 'San Francisco, CA', 'London, UK',
  'Tokyo, Japan', 'Sydney, Australia', 'Paris, France',
];

function getWeatherIcon(condition: string): string {
  const icons: Record<string, string> = {
    'Sunny': '☀️', 'Cloudy': '☁️', 'Rainy': '🌧️', 'Snowy': '❄️',
    'Windy': '💨', 'Clear': '🌙', 'Partly cloudy': '⛅',
    'Overcast': '☁️', 'Drizzle': '🌧️', 'Thunderstorm': '⛈️',
  };
  return icons[condition] || '🌤️';
}

export async function getWeatherData(location?: string): Promise<WeatherResponse> {
  if (config.weatherApiKey) {
    try {
      const query = location || 'auto:ip';
      const response = await fetch(
        `https://api.weatherapi.com/v1/current.json?key=${config.weatherApiKey}&q=${query}&aqi=no`
      );
      if (response.ok) {
        const data = await response.json();
        return {
          temp: Math.round(data.current.temp_c),
          condition: data.current.condition.text,
          humidity: data.current.humidity,
          windSpeed: Math.round(data.current.wind_kph),
          feelsLike: Math.round(data.current.feelslike_c),
          location: `${data.location.name}, ${data.location.country}`,
          icon: data.current.condition.icon,
        };
      }
    } catch (error) {
      console.error('Weather API error, falling back to mock:', error);
    }
  }

  await new Promise(resolve => setTimeout(resolve, 600));

  const weather = MOCK_WEATHER[Math.floor(Math.random() * MOCK_WEATHER.length)];
  const loc = LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)];

  return {
    ...weather,
    location: loc,
    icon: getWeatherIcon(weather.condition),
  };
}
