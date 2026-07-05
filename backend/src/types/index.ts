export interface User {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  created_at: string;
}

export interface Command {
  id: string;
  user_id: string;
  text: string;
  intent: string;
  response: string;
  status: 'success' | 'error';
  created_at: string;
}

export interface Note {
  id: string;
  user_id: string;
  title: string;
  content: string;
  category: string;
  pinned: number;
  created_at: string;
  updated_at: string;
}

export interface Reminder {
  id: string;
  user_id: string;
  title: string;
  description: string;
  due_date: string;
  completed: number;
  created_at: string;
}

export interface UserSettings {
  user_id: string;
  theme: 'light' | 'dark';
  voice_speed: number;
  voice_pitch: number;
  temperature_unit: 'celsius' | 'fahrenheit';
  default_location: string;
  notifications_enabled: number;
  updated_at: string;
}

export interface AuthPayload {
  userId: string;
  email: string;
}

export interface CommandResult {
  response: string;
  action?: string;
  appUrl?: string;
  data?: unknown;
}
