# AI Voice Assistant — Frontend (React + TypeScript)

Web UI for the AI Voice Assistant. Provides a voice interface (Web Speech API), a command input, response display (with text-to-speech), and dashboards for weather, notes, reminders, and settings.

## Features

- **Voice input** using the browser’s Web Speech API
- **Command history** (recent commands + status)
- **Weather panel**
- **Notes panel** (CRUD + pin)
- **Reminders panel** (CRUD + complete)
- **Settings** (theme, voice parameters, units)
- **Authenticated API calls** to the backend

## Tech Stack

- React (TypeScript)
- Vite
- Tailwind CSS
- Web Speech API (SpeechRecognition + SpeechSynthesis)

## Prerequisites

- Node.js **18+**
- npm
- Browser with Web Speech API support (Chrome/Edge/Safari recommended)

## Setup & Run

From the repo root:

```bash
npm install
npm run dev
```

Frontend runs at:

- `http://localhost:5173`

## Build & Production

```bash
npm run build
npm run preview
```

## API Integration

The frontend communicates with the backend using `src/services/api.ts`.

- Base API path: `const API_BASE = '/api'`
- Token stored in `localStorage` under: `auth_token`

### Auth header

If a token exists, requests include:

- `Authorization: Bearer <token>`

## Project Structure

```
src/
  App.tsx                      # Main app
  main.tsx                     # React entry
  components/
    AuthContext.tsx
    VoiceInput.tsx
    ResponseDisplay.tsx
    CommandHistory.tsx
    WeatherPanel.tsx
    NotesPanel.tsx
    RemindersPanel.tsx
    SettingsPage.tsx
    RegisterPage.tsx
  services/
    api.ts                      # Typed API client
    commandProcessor.ts        # (Client-side command logic if used)
    weatherService.ts          # (If used for mock/extra logic)
  utils/
    cn.ts
```

## Voice Commands

The backend performs intent recognition for server-side command processing.

Client responsibilities:
- Start/stop listening
- Capture interim + final transcription
- Send the final text to `POST /api/commands/process`
- Display the response returned by the backend
- Speak the response using the Web Speech API

## Browser Support Notes

- **Chrome / Edge**: best speech recognition
- **Safari**: generally good for speech synthesis/recognition
- **Firefox**: often partial/limited speech recognition

> Microphone access requires HTTPS in many environments.

## Troubleshooting

### Microphone not working

- Check browser permission for microphone
- Use a supported browser (Chrome/Edge)
- Reload the page
- Ensure the tab is not muted

### No sound from assistant

- Unmute tab + check system volume
- Click the speaker/replay control in the UI

### Backend API failures

- Ensure backend is running
- Confirm CORS allowlist includes your frontend origin
- Check browser console for request/response errors

## License

MIT

