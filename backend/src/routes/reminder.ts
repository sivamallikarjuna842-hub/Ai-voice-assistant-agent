import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { z } from 'zod';
import db from '../db/index.js';
import { authenticateToken } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';

const router = Router();

const reminderSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(1000).default(''),
  due_date: z.string().optional(),
});

router.get('/', authenticateToken, (req, res) => {
  const userId = req.user!.userId;
  const showCompleted = req.query.completed === 'true';

  let reminders;
  if (showCompleted) {
    reminders = db.prepare(
      `SELECT id, title, description, due_date, completed, created_at
       FROM reminders WHERE user_id = ?
       ORDER BY completed ASC, due_date ASC`
    ).all(userId);
  } else {
    reminders = db.prepare(
      `SELECT id, title, description, due_date, completed, created_at
       FROM reminders WHERE user_id = ? AND completed = 0
       ORDER BY due_date ASC`
    ).all(userId);
  }

  res.json({ reminders });
});

router.post('/', authenticateToken, validate(reminderSchema), (req, res) => {
  const userId = req.user!.userId;
  const { title, description, due_date } = req.body;
  const id = uuidv4();

  db.prepare(
    `INSERT INTO reminders (id, user_id, title, description, due_date)
     VALUES (?, ?, ?, ?, ?)`
  ).run(id, userId, title, description, due_date || null);

  const reminder = db.prepare('SELECT * FROM reminders WHERE id = ?').get(id);
  res.status(201).json({ reminder });
});

router.put('/:id', authenticateToken, validate(reminderSchema), (req, res) => {
  const userId = req.user!.userId;
  const { title, description, due_date } = req.body;

  const result = db.prepare(
    `UPDATE reminders SET title = ?, description = ?, due_date = ?
     WHERE id = ? AND user_id = ?`
  ).run(title, description, due_date || null, req.params.id, userId);

  if (result.changes === 0) {
    res.status(404).json({ error: 'Reminder not found' });
    return;
  }

  const reminder = db.prepare('SELECT * FROM reminders WHERE id = ?').get(req.params.id);
  res.json({ reminder });
});

router.delete('/:id', authenticateToken, (req, res) => {
  const userId = req.user!.userId;
  const result = db.prepare(
    'DELETE FROM reminders WHERE id = ? AND user_id = ?'
  ).run(req.params.id, userId);

  if (result.changes === 0) {
    res.status(404).json({ error: 'Reminder not found' });
    return;
  }

  res.json({ success: true });
});

router.post('/:id/complete', authenticateToken, (req, res) => {
  const userId = req.user!.userId;
  const reminder = db.prepare(
    'SELECT completed FROM reminders WHERE id = ? AND user_id = ?'
  ).get(req.params.id, userId) as { completed: number } | undefined;

  if (!reminder) {
    res.status(404).json({ error: 'Reminder not found' });
    return;
  }

  db.prepare(
    'UPDATE reminders SET completed = ? WHERE id = ?'
  ).run(reminder.completed ? 0 : 1, req.params.id);

  res.json({ success: true, completed: !reminder.completed });
});

export default router;
