export interface Command {
  id: string;
  text: string;
  timestamp: Date;
  status: 'processing' | 'success' | 'error';
  result?: string;
}

export interface WeatherData {
  temp: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  location: string;
  icon: string;
  feelsLike: number;
}

export interface CommandResult {
  response: string;
  action?: string;
  appUrl?: string;
  data?: unknown;
}

export interface User {
  id: string;
  email: string;
  name: string;
  created_at?: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  category: string;
  pinned: number;
  created_at: string;
  updated_at: string;
}

export interface Reminder {
  id: string;
  title: string;
  description: string;
  due_date: string | null;
  completed: number;
  created_at: string;
}

export interface UserSettings {
  theme: 'light' | 'dark';
  voice_speed: number;
  voice_pitch: number;
  temperature_unit: 'celsius' | 'fahrenheit';
  default_location: string;
  notifications_enabled: number;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}
