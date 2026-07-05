import { useState, useEffect } from 'react';
import { api } from '../services/api';
import type { Reminder } from '../types';

export default function RemindersPanel() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const fetchReminders = async () => {
    try {
      const res = await api.reminders.list();
      setReminders(res.reminders as Reminder[]);
    } catch (err) {
      console.error('Failed to fetch reminders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReminders(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.reminders.update(editingId, { title, description, due_date: dueDate || undefined });
      } else {
        await api.reminders.create({ title, description, due_date: dueDate || undefined });
      }
      resetForm();
      fetchReminders();
    } catch (err) {
      console.error('Failed to save reminder:', err);
    }
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setDueDate('');
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (reminder: Reminder) => {
    setTitle(reminder.title);
    setDescription(reminder.description);
    setDueDate(reminder.due_date || '');
    setEditingId(reminder.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await api.reminders.delete(id);
      fetchReminders();
    } catch (err) {
      console.error('Failed to delete reminder:', err);
    }
  };

  const handleComplete = async (id: string) => {
    try {
      await api.reminders.complete(id);
      fetchReminders();
    } catch (err) {
      console.error('Failed to toggle reminder:', err);
    }
  };

  const isOverdue = (due: string | null) => {
    if (!due) return false;
    return new Date(due) < new Date();
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-8">
        <p className="text-slate-600 text-center">Loading reminders...</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
      <div className="p-6 border-b border-slate-200 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Reminders</h3>
          <p className="text-sm text-slate-500">{reminders.length} active</p>
        </div>
        <button
          onClick={() => { setShowForm(!showForm); resetForm(); }}
          className="px-4 py-2 bg-indigo-500 text-white rounded-lg text-sm font-medium hover:bg-indigo-600 transition-colors"
        >
          {showForm ? 'Cancel' : '+ New Reminder'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="p-6 border-b border-slate-200 bg-slate-50">
          <div className="space-y-3">
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Reminder title"
              required
              className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-sm"
            />
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Description (optional)"
              rows={2}
              className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-sm resize-none"
            />
            <div className="flex gap-2 items-end">
              <div className="flex-1">
                <label className="block text-xs text-slate-500 mb-1">Due date</label>
                <input
                  type="datetime-local"
                  value={dueDate}
                  onChange={e => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-500 text-white rounded-lg text-sm font-medium hover:bg-indigo-600 transition-colors"
              >
                {editingId ? 'Update' : 'Save'}
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="divide-y divide-slate-200 max-h-80 overflow-y-auto">
        {reminders.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            No reminders yet. Create your first reminder!
          </div>
        ) : (
          reminders.map(reminder => (
            <div key={reminder.id} className="p-4 hover:bg-slate-50 transition-colors">
              <div className="flex items-start gap-3">
                <button
                  onClick={() => handleComplete(reminder.id)}
                  className={`flex-shrink-0 w-5 h-5 mt-0.5 rounded-full border-2 flex items-center justify-center transition-colors ${
                    reminder.completed
                      ? 'bg-green-500 border-green-500'
                      : 'border-slate-300 hover:border-indigo-500'
                  }`}
                >
                  {reminder.completed === 1 && (
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </button>

                <div className="flex-1 min-w-0">
                  <p className={`font-medium text-sm ${reminder.completed ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                    {reminder.title}
                  </p>
                  {reminder.description && (
                    <p className="text-sm text-slate-600 mt-0.5">{reminder.description}</p>
                  )}
                  {reminder.due_date && (
                    <p className={`text-xs mt-1 ${isOverdue(reminder.due_date) && !reminder.completed ? 'text-red-500' : 'text-slate-400'}`}>
                      {isOverdue(reminder.due_date) && !reminder.completed ? '⚠ ' : ''}
                      Due: {new Date(reminder.due_date).toLocaleString()}
                    </p>
                  )}
                </div>

                <div className="flex gap-1 flex-shrink-0">
                  <button onClick={() => handleEdit(reminder)} className="p-1.5 hover:bg-slate-200 rounded transition-colors text-xs" title="Edit">✏️</button>
                  <button onClick={() => handleDelete(reminder.id)} className="p-1.5 hover:bg-red-100 rounded transition-colors text-xs" title="Delete">🗑️</button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
