import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [confirmSent, setConfirmSent] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: {
          first_name: form.firstName.trim(),
          last_name: form.lastName.trim()
        }
      }
    });
    setLoading(false);

    if (signUpError) {
      setError(signUpError.message);
      return;
    }

    // If your Supabase project has "Confirm email" enabled, there's no
    // session yet — the user must click the emailed link before they can
    // log in. Otherwise `data.session` is already set and we can send them
    // straight in.
    if (data.session) {
      navigate('/');
    } else {
      setConfirmSent(true);
    }
  };

  if (confirmSent) {
    return (
      <AuthShell>
        <h1 className="font-display text-xl font-semibold text-omni-navy mb-2">Check your email</h1>
        <p className="text-sm text-omni-navy/60">
          We sent a confirmation link to <strong>{form.email}</strong>. Click it, then come back and log in.
        </p>
        <Link to="/login" className="inline-block mt-5 text-sm font-medium text-omni-teal hover:underline">
          Back to login
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <h1 className="font-display text-xl font-semibold text-omni-navy mb-1">Create your account</h1>
      <p className="text-sm text-omni-navy/50 mb-6">Start turning feature notes into PRDs in minutes.</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label="First name">
            <input
              name="firstName"
              value={form.firstName}
              onChange={handleChange}
              required
              className="input"
            />
          </Field>
          <Field label="Last name">
            <input name="lastName" value={form.lastName} onChange={handleChange} required className="input" />
          </Field>
        </div>

        <Field label="Email">
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            required
            className="input"
          />
        </Field>

        <Field label="Password">
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            required
            minLength={6}
            className="input"
          />
        </Field>

        {error && <p className="text-sm text-omni-coral">{error}</p>}

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Creating account…' : 'Sign up'}
        </button>
      </form>

      <p className="text-sm text-omni-navy/50 mt-6 text-center">
        Already have an account?{' '}
        <Link to="/login" className="text-omni-teal font-medium hover:underline">
          Log in
        </Link>
      </p>
    </AuthShell>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="block text-xs font-medium text-omni-navy/60 mb-1">{label}</span>
      {children}
    </label>
  );
}

function AuthShell({ children }) {
  return (
    <div className="min-h-screen bg-omni-navy flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <span className="font-display text-2xl font-semibold text-white">
            Omni<span className="text-omni-teal">Contact</span>
          </span>
          <p className="text-white/40 text-xs mt-1">PRD Studio</p>
        </div>
        <div className="bg-white rounded-xl p-7 shadow-xl">{children}</div>
      </div>
    </div>
  );
}
