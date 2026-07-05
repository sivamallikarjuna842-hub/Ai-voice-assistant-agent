interface CommandResult {
  response: string;
  action?: string;
  appUrl?: string;
  intent?: string;
  data?: unknown;
}

const APPS: Record<string, string> = {
  'google': 'https://google.com',
  'youtube': 'https://youtube.com',
  'github': 'https://github.com',
  'twitter': 'https://twitter.com',
  'linkedin': 'https://linkedin.com',
  'facebook': 'https://facebook.com',
  'instagram': 'https://instagram.com',
  'netflix': 'https://netflix.com',
  'amazon': 'https://amazon.com',
  'wikipedia': 'https://wikipedia.org',
  'reddit': 'https://reddit.com',
  'stackoverflow': 'https://stackoverflow.com',
};

const JOKES = [
  'Why did the developer go broke? Because he used up all his cache!',
  'How many programmers does it take to change a light bulb? None, that\'s a hardware problem!',
  'Why do programmers prefer dark mode? Because light attracts bugs!',
  'Why did the programmer quit his job? Because he didn\'t get arrays!',
  'What do you call a programmer from Finland? Nerdic!',
  'Why do Java developers wear glasses? Because they can\'t C#!',
  'What do you call a fake noodle? An impasta!',
  'Why did the scarecrow win an award? Because he was outstanding in his field!',
  'What do you call a bear with no teeth? A gummy bear!',
];

const delay = (ms: number = 300) => new Promise(resolve => setTimeout(resolve, ms));

interface IntentResult {
  intent: string;
  confidence: number;
  app?: string;
  numbers?: number[];
  operation?: string;
}

function recognizeIntent(text: string): IntentResult {
  const lower = text.toLowerCase().trim();

  if (lower.includes('weather') || lower.includes('temperature') || lower.includes('forecast')) {
    return { intent: 'weather', confidence: 0.95 };
  }

  if (lower.includes('time') || lower.includes('what time') || lower.includes('current time')) {
    return { intent: 'time', confidence: 0.98 };
  }

  if (lower.includes('joke') || lower.includes('make me laugh') || lower.includes('tell me a joke')) {
    return { intent: 'joke', confidence: 0.92 };
  }

  if (lower.includes('hello') || lower.includes('hi ') || lower === 'hi' || lower.includes('hey')) {
    return { intent: 'greeting', confidence: 0.99 };
  }

  if (lower.includes('goodbye') || lower.includes('bye') || lower.includes('exit') || lower.includes('see you')) {
    return { intent: 'farewell', confidence: 0.99 };
  }

  if (lower.includes('open') || lower.includes('launch') || lower.includes('go to')) {
    for (const [appName] of Object.entries(APPS)) {
      if (lower.includes(appName)) {
        return { intent: 'launch_app', confidence: 0.96, app: appName };
      }
    }
  }

  if (lower.includes('note') || lower.includes('remember') || lower.includes('write down')) {
    return { intent: 'create_note', confidence: 0.85 };
  }

  if (lower.includes('remind') || lower.includes('reminder') || lower.includes('remind me')) {
    return { intent: 'create_reminder', confidence: 0.85 };
  }

  const numRegex = /\d+/g;
  const nums = text.match(numRegex)?.map(Number) || [];
  if (nums.length >= 2 && (
    lower.includes('plus') || lower.includes('+') ||
    lower.includes('minus') || lower.includes('-') ||
    lower.includes('times') || lower.includes('multiply') || lower.includes('*') ||
    lower.includes('divide') || lower.includes('/')
  )) {
    return { intent: 'calculate', confidence: 0.85, numbers: nums };
  }

  if (lower.includes('who are you')) {
    return { intent: 'whoami', confidence: 0.95 };
  }

  if (lower.includes('help') || lower.includes('what can you do')) {
    return { intent: 'help', confidence: 0.95 };
  }

  if (lower.includes('thank')) {
    return { intent: 'thanks', confidence: 0.95 };
  }

  return { intent: 'general', confidence: 0.5 };
}

function getTimeString(): string {
  const now = new Date();
  const hours = now.getHours();
  const minutes = now.getMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const display = (hours % 12 || 12).toString().padStart(2, '0');
  return `${display}:${minutes} ${ampm}`;
}

function getDateString(): string {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export async function processVoiceCommand(command: string): Promise<CommandResult> {
  await delay(200);

  const { intent, app, numbers } = recognizeIntent(command);

  switch (intent) {
    case 'weather':
      return {
        response: 'Fetching the latest weather information for you...',
        action: 'get_weather',
        intent,
      };

    case 'time':
      return {
        response: `It's ${getTimeString()} on ${getDateString()}.`,
        intent,
      };

    case 'joke': {
      const joke = JOKES[Math.floor(Math.random() * JOKES.length)];
      return { response: joke, intent };
    }

    case 'greeting':
      return {
        response: ['Hello! How can I assist you today?', 'Hi there! What can I do for you?', 'Hey! What can I help you with?', 'Greetings! How may I be of service?'][Math.floor(Math.random() * 4)],
        intent,
      };

    case 'farewell':
      return {
        response: ['Goodbye! Have a great day!', 'See you later! Take care!', 'Bye! Thanks for using me!', 'Farewell! Until next time!'][Math.floor(Math.random() * 4)],
        intent,
      };

    case 'launch_app':
      if (app) {
        return {
          response: `Opening ${app} for you now.`,
          action: 'launch_app',
          appUrl: APPS[app],
          intent,
        };
      }
      return {
        response: 'Which app would you like to open? Try Google, YouTube, or GitHub.',
        intent,
      };

    case 'create_note':
      return {
        response: 'I\'ll save that as a note. You can view your notes in the Notes section.',
        action: 'open_notes',
        intent,
      };

    case 'create_reminder':
      return {
        response: 'I\'ll set that reminder for you. Check your reminders section for details.',
        action: 'open_reminders',
        intent,
      };

    case 'calculate': {
      if (numbers && numbers.length >= 2) {
        const lower = command.toLowerCase();
        let result: number;
        if (lower.includes('plus') || lower.includes('+')) result = numbers[0] + numbers[1];
        else if (lower.includes('minus') || lower.includes('-')) result = numbers[0] - numbers[1];
        else if (lower.includes('times') || lower.includes('multiply') || lower.includes('*')) result = numbers[0] * numbers[1];
        else if (lower.includes('divide') || lower.includes('/')) result = numbers[0] / numbers[1];
        else return { response: 'I could not calculate that.', intent };
        return { response: `The answer is ${Number.isInteger(result) ? result : result.toFixed(2)}.`, intent };
      }
      return { response: 'I could not understand the calculation.', intent };
    }

    case 'whoami':
      return {
        response: 'I am your AI Voice Assistant, built to help with voice commands, weather, notes, reminders, and more!',
        intent,
      };

    case 'help':
      return {
        response: 'I can help with: voice commands, weather updates, launching apps, telling jokes, calculations, notes, reminders, and more. Try saying "Open Google", "What\'s the weather?", or "Remind me to buy milk tomorrow".',
        intent,
      };

    case 'thanks':
      return {
        response: 'You\'re welcome! Happy to help! 😊',
        intent,
      };

    default:
      return {
        response: `You said: "${command}". I\'m not sure how to respond to that yet. Try asking about the weather, time, or ask me to open an app!`,
        intent,
      };
  }
}
