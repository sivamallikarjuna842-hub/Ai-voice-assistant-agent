# Voice Assistant Backend (Express + SQLite)

Server-side API for the AI Voice Assistant. Handles user authentication (JWT), command processing, weather, notes, reminders, and user settings.

## Features

- **JWT authentication**
- **SQLite persistence** (commands history, notes, reminders, settings)
- **Input validation** (Zod)
- **Security hardening** (Helmet, CORS allowlist)
- **API endpoints** for:
  - Auth: register/login/me
  - Commands: process + command history
  - Weather: authenticated weather fetch
  - Notes: CRUD + pin
  - Reminders: CRUD + complete
  - Settings: get/update

## Tech Stack

- **Node.js** + **Express**
- **TypeScript**
- **better-sqlite3**
- **JWT** (`jsonwebtoken`)
- **Password hashing** (`bcryptjs`)
- **Validation** (`zod`)
- **Security** (`helmet`, CORS)

## Prerequisites

- Node.js **18+**
- npm

## Environment Variables

Create a file at `backend/.env`.

> Note: the backend loads env from `backend/src/../.env` (effectively `backend/.env`).

Example:

```bash
PORT=3001
JWT_SECRET=change_me
WEATHER_API_KEY=
DATABASE_PATH=./data/assistant.db
```

- `WEATHER_API_KEY`: optional (used only if you wire a real weather provider)
- `DATABASE_PATH`: location of the SQLite DB file

## Setup & Run

From the repo root:

```bash
# backend install
cd backend
npm install

# start dev server
npm run dev
```

Backend runs at:

- `http://localhost:<PORT>` (default `3001`)

### Build & Production Start

```bash
cd backend
npm run build
npm run start
```

## Database

- DB file: `backend/data/assistant.db`
- Schema: `backend/src/db/schema.sql`

### Initialize / Create tables

The backend initializes the schema at startup by executing `schema.sql`.

If you want to run schema init manually:

```bash
cd backend
npm run db:init
```

## CORS

CORS is configured with an allowlist of:

- `http://localhost:5173`
- `http://localhost:4173`

If your frontend origin differs, update the allowlist in `backend/src/index.ts`.

## API Authentication

Most endpoints require a Bearer token.

### Request Header

```http
Authorization: Bearer <token>
```

Token is returned by:
- `POST /api/auth/register`
- `POST /api/auth/login`

## API Reference

### Health

`GET /api/health`

```json
{ "status": "ok", "timestamp": "..." }
```

### Auth

#### Register

`POST /api/auth/register`

Body:

```json
{ "email": "user@example.com", "password": "password", "name": "User" }
```

Response:

```json
{ "token": "...", "user": { "id": "...", "email": "...", "name": "..." } }
```

#### Login

`POST /api/auth/login`

Body:

```json
{ "email": "user@example.com", "password": "password" }
```

Response:

```json
{ "token": "...", "user": { "id": "...", "email": "...", "name": "..." } }
```

#### Current user

`GET /api/auth/me`

Headers:
- `Authorization: Bearer <token>`

Response:

```json
{ "user": { "id": "...", "email": "...", "name": "..." } }
```

### Commands

#### Process a command

`POST /api/commands/process`

Body:

```json
{ "text": "Open Google" }
```

Response:

```json
{
  "response": "Opening google for you now.",
  "action": "launch_app",
  "appUrl": "https://google.com",
  "data": null
}
```

Headers:
- `Authorization: Bearer <token>`

#### Command history

`GET /api/commands/history?limit=50&offset=0`

Headers:
- `Authorization: Bearer <token>`

Response:

```json
{ "commands": [/* rows */], "total": 123 }
```

#### Delete one command

`DELETE /api/commands/history/:id`

Headers:
- `Authorization: Bearer <token>`

Response:

```json
{ "success": true }
```

#### Clear all commands

`DELETE /api/commands/history`

Headers:
- `Authorization: Bearer <token>`

Response:

```json
{ "success": true }
```

### Weather

`GET /api/weather`

Headers:
- `Authorization: Bearer <token>`

Response (example):

```json
{
  "temp": 22,
  "condition": "Sunny",
  "humidity": 40,
  "windSpeed": 8,
  "feelsLike": 23,
  "location": "Your City",
  "icon": "sunny"
}
```

> Weather provider is implemented in `backend/src/services/weatherService.ts`.

### Notes

All routes are authenticated.

- `GET /api/notes?category=general`
- `POST /api/notes`
- `PUT /api/notes/:id`
- `DELETE /api/notes/:id`
- `POST /api/notes/:id/pin`

Create note body:

```json
{ "title": "Idea", "content": "...", "category": "general" }
```

### Reminders

All routes are authenticated.

- `GET /api/reminders?completed=false`
- `POST /api/reminders`
- `PUT /api/reminders/:id`
- `DELETE /api/reminders/:id`
- `POST /api/reminders/:id/complete`

Create reminder body:

```json
{ "title": "Buy milk", "description": "2 liters", "due_date": "2026-06-30" }
```

### Settings

- `GET /api/settings`
- `PUT /api/settings`

Update body example:

```json
{
  "theme": "dark",
  "voice_speed": 1.1,
  "voice_pitch": 1.0,
  "temperature_unit": "celsius",
  "default_location": "New York",
  "notifications_enabled": true
}
```

## Example: curl

### 1) Register

```bash
curl -sS -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password","name":"User"}'
```

### 2) Login + get token

```bash
TOKEN=$(curl -sS -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password"}' \
  | node -p "require('fs').readFileSync(0,'utf8')")
```

(If you want a copy/paste friendly flow, use a REST client like Postman; the app frontend already handles this.)

### 3) Process a command

```bash
curl -sS -X POST http://localhost:3001/api/commands/process \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"text":"Open GitHub"}'
```

## Troubleshooting

### 401 / 403 errors

- Ensure `Authorization: Bearer <token>` is present
- Ensure the token is not expired
- Confirm you are using the correct backend URL/port

### CORS blocked requests

- The backend allowlist only includes `localhost:5173` and `localhost:4173`
- Update `cors({ origin: [...] })` in `backend/src/index.ts`

### Weather errors

- If you integrate a real weather API, set `WEATHER_API_KEY`
- Check backend logs for `Weather fetch error`

## License

MIT

