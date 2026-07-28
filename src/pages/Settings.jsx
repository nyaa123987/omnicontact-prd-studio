import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { supabase } from '../lib/supabaseClient';
import { updateOwnPassword } from '../lib/account.js';

export default function Settings() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();

  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (form.newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setSaving(true);
    try {
      await updateOwnPassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
        email: user.email
      });
      setSuccess('Password updated.');
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (e) {
      setError(e.message || 'Could not update your password.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/signup');
  };

  return (
    <>
      <PageHeader title="Settings" subtitle="Manage your account." />

      <div className="px-4 md:px-6 py-6 space-y-6 max-w-lg">
        <div className="bg-white rounded-xl p-5 md:p-6">
          <h2 className="font-display text-sm font-semibold text-omni-navy mb-4">Account</h2>
          <p className="text-sm text-omni-navy/70">
            {profile?.first_name} {profile?.last_name}
          </p>
          <p className="text-sm text-omni-navy/40">{user?.email}</p>
        </div>

        <div className="bg-white rounded-xl p-5 md:p-6">
          <h2 className="font-display text-sm font-semibold text-omni-navy mb-4">Change password</h2>

          <form onSubmit={handleChangePassword} className="space-y-4">
            <label className="block">
              <span className="block text-xs font-medium text-omni-navy/60 mb-1">Current password</span>
              <input
                type="password"
                name="currentPassword"
                value={form.currentPassword}
                onChange={handleChange}
                required
                className="input"
              />
            </label>
            <label className="block">
              <span className="block text-xs font-medium text-omni-navy/60 mb-1">New password</span>
              <input
                type="password"
                name="newPassword"
                value={form.newPassword}
                onChange={handleChange}
                required
                minLength={6}
                className="input"
              />
            </label>
            <label className="block">
              <span className="block text-xs font-medium text-omni-navy/60 mb-1">Confirm new password</span>
              <input
                type="password"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                required
                minLength={6}
                className="input"
              />
            </label>

            {error && <p className="text-sm text-omni-coral">{error}</p>}
            {success && <p className="text-sm text-omni-teal">{success}</p>}

            <button type="submit" disabled={saving} className="btn-primary w-full">
              {saving ? 'Updating…' : 'Update password'}
            </button>
          </form>
        </div>

        <button
          onClick={handleLogout}
          className="w-full border border-omni-coral/40 text-omni-coral font-medium text-sm py-2.5 rounded-md hover:bg-omni-coral/10 transition-colors"
        >
          Log out
        </button>
      </div>
    </>
  );
}
