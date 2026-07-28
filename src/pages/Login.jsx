import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: form.email,
      password: form.password
    });

    setLoading(false);

    if (signInError) {
      setError(signInError.message);
      return;
    }

    navigate('/');
  };

  return (
    <div className="min-h-screen bg-omni-navy flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <span className="font-display text-2xl font-semibold text-white">
            Omni<span className="text-omni-teal">Contact</span>
          </span>
          <p className="text-white/40 text-xs mt-1">PRD Studio</p>
        </div>

        <div className="bg-white rounded-xl p-7 shadow-xl">
          <h1 className="font-display text-xl font-semibold text-omni-navy mb-1">Welcome back</h1>
          <p className="text-sm text-omni-navy/50 mb-6">Log in to keep working on your PRDs.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block">
              <span className="block text-xs font-medium text-omni-navy/60 mb-1">Email</span>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
                className="input"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-omni-navy/60 mb-1">Password</span>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                required
                className="input"
              />
            </label>

            {error && <p className="text-sm text-omni-coral">{error}</p>}

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Logging in…' : 'Log in'}
            </button>
          </form>

          <p className="text-sm text-omni-navy/50 mt-6 text-center">
            New to OmniContact PRD Studio?{' '}
            <Link to="/signup" className="text-omni-teal font-medium hover:underline">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
