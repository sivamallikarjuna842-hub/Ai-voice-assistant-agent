import { api } from './api';
import type { CommandResult } from '../types';

export async function processVoiceCommand(command: string): Promise<CommandResult> {
  try {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      return fallbackProcessor(command);
    }

    const result = await api.commands.process(command);
    return {
      response: result.response,
      action: result.action,
      appUrl: result.appUrl,
    };
  } catch {
    return fallbackProcessor(command);
  }
}

function fallbackProcessor(command: string): CommandResult {
  const lower = command.toLowerCase().trim();

  if (lower.includes('weather') || lower.includes('temperature')) {
    return { response: 'Fetching weather information...', action: 'get_weather' };
  }

  if (lower.includes('time') || lower.includes('what time')) {
    const now = new Date();
    const time = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    return { response: `The current time is ${time}.` };
  }

  if (lower.includes('joke') || lower.includes('tell me')) {
    const jokes = [
      'Why did the developer go broke? Because he used up all his cache!',
      'How many programmers does it take to change a light bulb? None, that\'s a hardware problem!',
      'Why do programmers prefer dark mode? Because light attracts bugs!',
    ];
    return { response: jokes[Math.floor(Math.random() * jokes.length)] };
  }

  if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) {
    return { response: 'Hello! Sign in to unlock all features.' };
  }

  if (lower.includes('open') || lower.includes('launch')) {
    const apps: Record<string, string> = {
      'google': 'https://google.com',
      'youtube': 'https://youtube.com',
      'github': 'https://github.com',
    };
    for (const [app, url] of Object.entries(apps)) {
      if (lower.includes(app)) {
        return { response: `Opening ${app}...`, action: 'launch_app', appUrl: url };
      }
    }
  }

  return { response: `You said: "${command}". Sign in for full command processing.` };
}
