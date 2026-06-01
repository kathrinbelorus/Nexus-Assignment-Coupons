import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { loginAdmin } from '../api/adminApi';

export default function AdminPasswordPage({ onLoginSuccess, onBack }) {
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await loginAdmin(password);
      onLoginSuccess(data.token);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="landing-root">
      <div className="landing-blob landing-blob-1" />
      <div className="landing-blob landing-blob-2" />

      <div className="landing-card" style={{ maxWidth: 420 }}>
        <div className="landing-logo admin-logo">
          <Lock size={34} strokeWidth={1.8} />
        </div>

        <h1 className="landing-title" style={{ fontSize: '1.75rem' }}>Admin Login</h1>
        <p className="landing-subtitle">Enter your admin password to continue</p>

        {error && <div className="login-error" style={{ marginBottom: '1.25rem' }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ width: '100%' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="admin-password-input">Password</label>
            <input
              id="admin-password-input"
              type="password"
              className="form-input"
              placeholder="Enter admin password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoFocus
              required
            />
          </div>
          <button
            id="btn-admin-signin"
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem', padding: '0.85rem' }}
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <button
          id="btn-admin-back"
          className="btn btn-secondary"
          onClick={onBack}
          style={{ width: '100%', justifyContent: 'center', marginTop: '0.75rem' }}
        >
          ← Back
        </button>
      </div>
    </div>
  );
}
