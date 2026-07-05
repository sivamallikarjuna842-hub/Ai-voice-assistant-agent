import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config.js';
import authRoutes from './routes/auth.js';
import commandRoutes from './routes/commands.js';
import weatherRoutes from './routes/weather.js';
import noteRoutes from './routes/note.js';
import reminderRoutes from './routes/reminder.js';
import settingsRoutes from './routes/settings.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:4173'], credentials: true }));
app.use(express.json({ limit: '1mb' }));

app.use('/api/auth', authRoutes);
app.use('/api/commands', commandRoutes);
app.use('/api/weather', weatherRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/settings', settingsRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.listen(config.port, () => {
  console.log(`Voice Assistant API running on http://localhost:${config.port}`);
});

export default app;
