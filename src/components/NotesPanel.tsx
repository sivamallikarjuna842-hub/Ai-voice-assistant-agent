import { useState, useEffect } from 'react';
import { api } from '../services/api';
import type { Note } from '../types';

const CATEGORIES = ['general', 'work', 'personal', 'ideas'];

export default function NotesPanel() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('general');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filterCat, setFilterCat] = useState('');

  const fetchNotes = async () => {
    try {
      const res = filterCat
        ? await api.notes.list(filterCat)
        : await api.notes.list();
      setNotes(res.notes as Note[]);
    } catch (err) {
      console.error('Failed to fetch notes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchNotes(); }, [filterCat]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.notes.update(editingId, { title, content, category });
      } else {
        await api.notes.create({ title, content, category });
      }
      setTitle('');
      setContent('');
      setCategory('general');
      setEditingId(null);
      setShowForm(false);
      fetchNotes();
    } catch (err) {
      console.error('Failed to save note:', err);
    }
  };

  const handleEdit = (note: Note) => {
    setTitle(note.title);
    setContent(note.content);
    setCategory(note.category);
    setEditingId(note.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await api.notes.delete(id);
      fetchNotes();
    } catch (err) {
      console.error('Failed to delete note:', err);
    }
  };

  const handlePin = async (id: string) => {
    try {
      await api.notes.pin(id);
      fetchNotes();
    } catch (err) {
      console.error('Failed to pin note:', err);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-8">
        <p className="text-slate-600 text-center">Loading notes...</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
      <div className="p-6 border-b border-slate-200 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Notes</h3>
          <p className="text-sm text-slate-500">{notes.length} note{notes.length !== 1 ? 's' : ''}</p>
        </div>
        <button
          onClick={() => { setShowForm(!showForm); setEditingId(null); setTitle(''); setContent(''); setCategory('general'); }}
          className="px-4 py-2 bg-indigo-500 text-white rounded-lg text-sm font-medium hover:bg-indigo-600 transition-colors"
        >
          {showForm ? 'Cancel' : '+ New Note'}
        </button>
      </div>

      {/* Category filter */}
      <div className="px-6 py-3 border-b border-slate-100 flex gap-2 overflow-x-auto">
        <button
          onClick={() => setFilterCat('')}
          className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${!filterCat ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
        >
          All
        </button>
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setFilterCat(cat)}
            className={`px-3 py-1 rounded-full text-xs font-medium capitalize transition-colors ${filterCat === cat ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* New/Edit form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="p-6 border-b border-slate-200 bg-slate-50">
          <div className="space-y-3">
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Note title"
              required
              className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-sm"
            />
            <textarea
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="Write your note..."
              rows={3}
              className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-sm resize-none"
            />
            <div className="flex gap-2">
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
              >
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat} className="capitalize">{cat}</option>
                ))}
              </select>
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

      {/* Notes list */}
      <div className="divide-y divide-slate-200 max-h-80 overflow-y-auto">
        {notes.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            No notes yet. Create your first note!
          </div>
        ) : (
          notes.map(note => (
            <div key={note.id} className="p-4 hover:bg-slate-50 transition-colors">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    {note.pinned === 1 && <span className="text-xs">📌</span>}
                    <h4 className="font-medium text-slate-900 text-sm truncate">{note.title}</h4>
                    <span className="px-2 py-0.5 bg-slate-100 rounded-full text-xs text-slate-600 capitalize">{note.category}</span>
                  </div>
                  {note.content && (
                    <p className="text-sm text-slate-600 mt-1 line-clamp-2">{note.content}</p>
                  )}
                  <p className="text-xs text-slate-400 mt-1">
                    {new Date(note.updated_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <button onClick={() => handlePin(note.id)} className="p-1.5 hover:bg-slate-200 rounded transition-colors text-xs" title="Pin">
                    📌
                  </button>
                  <button onClick={() => handleEdit(note)} className="p-1.5 hover:bg-slate-200 rounded transition-colors text-xs" title="Edit">
                    ✏️
                  </button>
                  <button onClick={() => handleDelete(note.id)} className="p-1.5 hover:bg-red-100 rounded transition-colors text-xs" title="Delete">
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
