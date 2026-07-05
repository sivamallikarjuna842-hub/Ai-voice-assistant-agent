import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { z } from 'zod';
import db from '../db/index.js';
import { authenticateToken } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';
import { processVoiceCommand } from '../services/nlpService.js';

const router = Router();

const commandSchema = z.object({
  text: z.string().min(1).max(1000),
});

router.post('/process', authenticateToken, validate(commandSchema), async (req, res) => {
  try {
    const { text } = req.body;
    const userId = req.user!.userId;

    const result = await processVoiceCommand(text);

    const id = uuidv4();
    db.prepare(
      `INSERT INTO commands (id, user_id, text, intent, response, status)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(id, userId, text, result.intent || 'general', result.response, 'success');

    res.json({
      response: result.response,
      action: result.action,
      appUrl: result.appUrl,
      data: result.data,
    });
  } catch (error) {
    console.error('Command processing error:', error);
    res.status(500).json({ error: 'Failed to process command' });
  }
});

router.get('/history', authenticateToken, (req, res) => {
  const userId = req.user!.userId;
  const limit = Math.min(parseInt(req.query.limit as string) || 50, 200);
  const offset = parseInt(req.query.offset as string) || 0;

  const commands = db.prepare(
    `SELECT id, text, intent, response, status, created_at
     FROM commands WHERE user_id = ?
     ORDER BY created_at DESC LIMIT ? OFFSET ?`
  ).all(userId, limit, offset);

  const total = db.prepare(
    'SELECT COUNT(*) as count FROM commands WHERE user_id = ?'
  ).get(userId) as { count: number };

  res.json({ commands, total: total.count });
});

router.delete('/history/:id', authenticateToken, (req, res) => {
  const userId = req.user!.userId;
  const result = db.prepare(
    'DELETE FROM commands WHERE id = ? AND user_id = ?'
  ).run(req.params.id, userId);

  if (result.changes === 0) {
    res.status(404).json({ error: 'Command not found' });
    return;
  }

  res.json({ success: true });
});

router.delete('/history', authenticateToken, (req, res) => {
  const userId = req.user!.userId;
  db.prepare('DELETE FROM commands WHERE user_id = ?').run(userId);
  res.json({ success: true });
});

export default router;
