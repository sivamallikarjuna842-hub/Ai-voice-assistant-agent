import type { WeatherData } from '../types';

interface WeatherPanelProps {
  weather: WeatherData;
  onRefresh: () => void;
}

export default function WeatherPanel({ weather, onRefresh }: WeatherPanelProps) {
  const getWeatherIcon = (condition: string) => {
    const conditions: Record<string, string> = {
      'Sunny': '☀️',
      'Cloudy': '☁️',
      'Rainy': '🌧️',
      'Snowy': '❄️',
      'Windy': '💨',
      'Clear': '🌙',
      'Partly cloudy': '⛅',
      'Overcast': '☁️',
      'Drizzle': '🌧️',
      'Thunderstorm': '⛈️',
    };
    
    for (const [key, icon] of Object.entries(conditions)) {
      if (condition.toLowerCase().includes(key.toLowerCase())) {
        return icon;
      }
    }
    return '🌤️';
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-slate-900">Weather</h3>
        <button
          onClick={onRefresh}
          className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          title="Refresh"
        >
          <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>

      <div className="space-y-4">
        {/* Location */}
        <div className="text-center">
          <p className="text-sm text-slate-600 mb-2">{weather.location}</p>
          <div className="text-5xl mb-2">{getWeatherIcon(weather.condition)}</div>
          <p className="text-2xl font-bold text-slate-900">{weather.temp}°</p>
          <p className="text-slate-600">{weather.condition}</p>
          <p className="text-xs text-slate-500">Feels like {weather.feelsLike}°</p>
        </div>

        {/* Details */}
        <div className="bg-slate-50 rounded-lg p-4 space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-slate-600">Humidity</span>
            <span className="font-semibold text-slate-900">{weather.humidity}%</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-slate-600">Wind Speed</span>
            <span className="font-semibold text-slate-900">{weather.windSpeed} km/h</span>
          </div>
        </div>

        {/* Quick action */}
        <button className="w-full py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg transition-colors text-sm font-medium">
          7-day Forecast
        </button>
      </div>
    </div>
  );
}
