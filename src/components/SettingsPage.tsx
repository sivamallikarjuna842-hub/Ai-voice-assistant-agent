import { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { api } from '../services/api';
import type { UserSettings } from '../types';

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.settings.get()
      .then(res => setSettings(res.settings as UserSettings))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    if (!settings) return;
    setSaving(true);
    setMessage('');
    try {
      await api.settings.update(settings as unknown as Record<string, unknown>);
      setMessage('Settings saved!');
      setTimeout(() => setMessage(''), 2000);
    } catch (err) {
      setMessage('Failed to save settings');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-8">
        <p className="text-slate-600 text-center">Loading settings...</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
      <div className="p-6 border-b border-slate-200">
        <h3 className="text-lg font-semibold text-slate-900">Settings</h3>
        <p className="text-sm text-slate-500">Customize your assistant experience</p>
      </div>

      <div className="p-6 space-y-6">
        {/* Profile */}
        <div>
          <h4 className="text-sm font-semibold text-slate-900 mb-3">Profile</h4>
          <div className="bg-slate-50 rounded-lg p-4 space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-slate-600">Name</span>
              <span className="text-sm font-medium text-slate-900">{user?.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-slate-600">Email</span>
              <span className="text-sm font-medium text-slate-900">{user?.email}</span>
            </div>
          </div>
        </div>

        {/* Voice Settings */}
        <div>
          <h4 className="text-sm font-semibold text-slate-900 mb-3">Voice</h4>
          <div className="space-y-4">
            <div>
              <label className="flex justify-between text-sm text-slate-600 mb-1">
                <span>Voice Speed</span>
                <span className="font-medium">{settings?.voice_speed?.toFixed(1) || '1.0'}x</span>
              </label>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.1"
                value={settings?.voice_speed || 1.0}
                onChange={e => setSettings(prev => prev ? { ...prev, voice_speed: parseFloat(e.target.value) } : null)}
                className="w-full accent-indigo-500"
              />
            </div>
            <div>
              <label className="flex justify-between text-sm text-slate-600 mb-1">
                <span>Voice Pitch</span>
                <span className="font-medium">{settings?.voice_pitch?.toFixed(1) || '1.0'}x</span>
              </label>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.1"
                value={settings?.voice_pitch || 1.0}
                onChange={e => setSettings(prev => prev ? { ...prev, voice_pitch: parseFloat(e.target.value) } : null)}
                className="w-full accent-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Preferences */}
        <div>
          <h4 className="text-sm font-semibold text-slate-900 mb-3">Preferences</h4>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">Temperature Unit</span>
              <select
                value={settings?.temperature_unit || 'celsius'}
                onChange={e => setSettings(prev => prev ? { ...prev, temperature_unit: e.target.value as 'celsius' | 'fahrenheit' } : null)}
                className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
              >
                <option value="celsius">Celsius</option>
                <option value="fahrenheit">Fahrenheit</option>
              </select>
            </div>

            <div>
              <label className="block text-sm text-slate-600 mb-1">Default Location</label>
              <input
                type="text"
                value={settings?.default_location || ''}
                onChange={e => setSettings(prev => prev ? { ...prev, default_location: e.target.value } : null)}
                placeholder="e.g. New York"
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm text-slate-600">Notifications</span>
                <p className="text-xs text-slate-400">Enable reminder notifications</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings?.notifications_enabled === 1}
                  onChange={e => setSettings(prev => prev ? { ...prev, notifications_enabled: e.target.checked ? 1 : 0 } : null)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-500"></div>
              </label>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4 border-t border-slate-200">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg font-medium hover:shadow-lg transition-all disabled:opacity-50 text-sm"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
          <button
            onClick={logout}
            className="px-6 py-2.5 bg-red-50 text-red-600 rounded-lg font-medium hover:bg-red-100 transition-colors text-sm"
          >
            Sign Out
          </button>
        </div>

        {message && (
          <div className="px-4 py-2 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700">
            {message}
          </div>
        )}
      </div>
    </div>
  );
}
