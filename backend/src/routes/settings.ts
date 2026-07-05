import { Router } from 'express';
import { z } from 'zod';
import db from '../db/index.js';
import { authenticateToken } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';

const router = Router();

const settingsSchema = z.object({
  theme: z.enum(['light', 'dark']).optional(),
  voice_speed: z.number().min(0.5).max(2.0).optional(),
  voice_pitch: z.number().min(0.5).max(2.0).optional(),
  temperature_unit: z.enum(['celsius', 'fahrenheit']).optional(),
  default_location: z.string().max(100).optional(),
  notifications_enabled: z.boolean().optional(),
});

router.get('/', authenticateToken, (req, res) => {
  const userId = req.user!.userId;

  let settings = db.prepare(
    'SELECT * FROM user_settings WHERE user_id = ?'
  ).get(userId);

  if (!settings) {
    db.prepare('INSERT INTO user_settings (user_id) VALUES (?)').run(userId);
    settings = db.prepare(
      'SELECT * FROM user_settings WHERE user_id = ?'
    ).get(userId);
  }

  res.json({ settings });
});

router.put('/', authenticateToken, validate(settingsSchema), (req, res) => {
  const userId = req.user!.userId;
  const updates = req.body;

  const fields: string[] = [];
  const values: unknown[] = [];

  if (updates.theme !== undefined) {
    fields.push('theme = ?');
    values.push(updates.theme);
  }
  if (updates.voice_speed !== undefined) {
    fields.push('voice_speed = ?');
    values.push(updates.voice_speed);
  }
  if (updates.voice_pitch !== undefined) {
    fields.push('voice_pitch = ?');
    values.push(updates.voice_pitch);
  }
  if (updates.temperature_unit !== undefined) {
    fields.push('temperature_unit = ?');
    values.push(updates.temperature_unit);
  }
  if (updates.default_location !== undefined) {
    fields.push('default_location = ?');
    values.push(updates.default_location);
  }
  if (updates.notifications_enabled !== undefined) {
    fields.push('notifications_enabled = ?');
    values.push(updates.notifications_enabled ? 1 : 0);
  }

  if (fields.length > 0) {
    fields.push("updated_at = datetime('now')");
    db.prepare(
      `UPDATE user_settings SET ${fields.join(', ')} WHERE user_id = ?`
    ).run(...values, userId);
  }

  const settings = db.prepare(
    'SELECT * FROM user_settings WHERE user_id = ?'
  ).get(userId);

  res.json({ settings });
});

export default router;
