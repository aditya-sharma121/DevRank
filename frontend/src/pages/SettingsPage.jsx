import { useEffect, useState } from 'react';
import { Save, CheckCircle2 } from 'lucide-react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

export function SettingsPage() {
  const { profile, refreshProfile } = useAuth();
  const { theme, setTheme } = useTheme();

  const [form, setForm] = useState({
    username: profile?.username || '',
    full_name: profile?.full_name || '',
    bio: profile?.bio || '',
    country: profile?.country || '',
    preferred_language: profile?.preferred_language || 'python',
    github_url: profile?.github_url || '',
    linkedin_url: profile?.linkedin_url || '',
    website_url: profile?.website_url || '',
  });
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!profile) return;
    setForm({
      username: profile.username || '',
      full_name: profile.full_name || '',
      bio: profile.bio || '',
      country: profile.country || '',
      preferred_language: profile.preferred_language || 'python',
      github_url: profile.github_url || '',
      linkedin_url: profile.linkedin_url || '',
      website_url: profile.website_url || '',
    });
  }, [profile]);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSaved(false);
    try {
      await api.patch('/users/me', { ...form, theme });
      await refreshProfile();
      setSaved(true);
    } catch (err) {
      setError(err.message);
    }
  };

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-fade-in">
      <h1 className="text-3xl font-extrabold tracking-tight">Settings</h1>

      <form onSubmit={handleSave} className="card p-6 space-y-4">
        {error && <div className="p-3 rounded-xl bg-rose-500/10 text-rose-500 text-sm">{error}</div>}
        {saved && (
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-500 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> Profile updated successfully.
          </div>
        )}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Username</label>
            <input value={form.username} onChange={set('username')} className="input-field" required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Full Name</label>
            <input value={form.full_name} onChange={set('full_name')} className="input-field" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Bio</label>
          <textarea rows={3} value={form.bio} onChange={set('bio')} className="input-field" placeholder="Tell others about your coding journey..." />
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Country</label>
            <input value={form.country} onChange={set('country')} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Preferred Language</label>
            <select value={form.preferred_language} onChange={set('preferred_language')} className="input-field">
              <option value="python">Python 3</option>
              <option value="cpp">C++</option>
              <option value="java">Java</option>
              <option value="c">C</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Theme</label>
            <select value={theme} onChange={(e) => setTheme(e.target.value)} className="input-field">
              <option value="dark">Dark</option>
              <option value="light">Light</option>
            </select>
          </div>
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">GitHub URL</label>
            <input value={form.github_url} onChange={set('github_url')} className="input-field" placeholder="https://github.com/..." />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">LinkedIn URL</label>
            <input value={form.linkedin_url} onChange={set('linkedin_url')} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Website</label>
            <input value={form.website_url} onChange={set('website_url')} className="input-field" />
          </div>
        </div>
        <div className="pt-2">
          <button type="submit" className="btn-primary">
            <Save className="w-4 h-4" /> Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}
