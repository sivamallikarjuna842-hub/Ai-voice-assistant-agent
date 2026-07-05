import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { z } from 'zod';
import db from '../db/index.js';
import { authenticateToken } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';

const router = Router();

const noteSchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().max(10000).default(''),
  category: z.string().max(50).default('general'),
});

router.get('/', authenticateToken, (req, res) => {
  const userId = req.user!.userId;
  const category = req.query.category as string | undefined;

  let notes;
  if (category) {
    notes = db.prepare(
      `SELECT id, title, content, category, pinned, created_at, updated_at
       FROM notes WHERE user_id = ? AND category = ?
       ORDER BY pinned DESC, updated_at DESC`
    ).all(userId, category);
  } else {
    notes = db.prepare(
      `SELECT id, title, content, category, pinned, created_at, updated_at
       FROM notes WHERE user_id = ?
       ORDER BY pinned DESC, updated_at DESC`
    ).all(userId);
  }

  res.json({ notes });
});

router.post('/', authenticateToken, validate(noteSchema), (req, res) => {
  const userId = req.user!.userId;
  const { title, content, category } = req.body;
  const id = uuidv4();

  db.prepare(
    `INSERT INTO notes (id, user_id, title, content, category)
     VALUES (?, ?, ?, ?, ?)`
  ).run(id, userId, title, content, category);

  const note = db.prepare('SELECT * FROM notes WHERE id = ?').get(id);
  res.status(201).json({ note });
});

router.put('/:id', authenticateToken, validate(noteSchema), (req, res) => {
  const userId = req.user!.userId;
  const { title, content, category } = req.body;

  const result = db.prepare(
    `UPDATE notes SET title = ?, content = ?, category = ?, updated_at = datetime('now')
     WHERE id = ? AND user_id = ?`
  ).run(title, content, category, req.params.id, userId);

  if (result.changes === 0) {
    res.status(404).json({ error: 'Note not found' });
    return;
  }

  const note = db.prepare('SELECT * FROM notes WHERE id = ?').get(req.params.id);
  res.json({ note });
});

router.delete('/:id', authenticateToken, (req, res) => {
  const userId = req.user!.userId;
  const result = db.prepare(
    'DELETE FROM notes WHERE id = ? AND user_id = ?'
  ).run(req.params.id, userId);

  if (result.changes === 0) {
    res.status(404).json({ error: 'Note not found' });
    return;
  }

  res.json({ success: true });
});

router.post('/:id/pin', authenticateToken, (req, res) => {
  const userId = req.user!.userId;
  const note = db.prepare(
    'SELECT pinned FROM notes WHERE id = ? AND user_id = ?'
  ).get(req.params.id, userId) as { pinned: number } | undefined;

  if (!note) {
    res.status(404).json({ error: 'Note not found' });
    return;
  }

  db.prepare(
    `UPDATE notes SET pinned = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(note.pinned ? 0 : 1, req.params.id);

  res.json({ success: true, pinned: !note.pinned });
});

export default router;
