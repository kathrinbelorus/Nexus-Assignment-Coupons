import React, { useState } from 'react';
import LandingPage        from './components/LandingPage';
import AdminPasswordPage  from './components/AdminPasswordPage';
import CustomerView       from './components/CustomerView';
import AdminView          from './components/AdminView';

// ─────────────────────────────────────────────
// View state machine:
//   'landing'     → role selection
//   'admin-login' → password screen
//   'customer'    → shop
//   'admin'       → admin panel
// ─────────────────────────────────────────────
export default function App() {
  const [view, setView]           = useState('landing');
  const [adminToken, setAdminToken] = useState(() => localStorage.getItem('adminToken'));

  function handleSelectClient() {
    setView('customer');
  }

  function handleSelectAdmin() {
    if (adminToken) setView('admin');
    else setView('admin-login');
  }

  function handleLoginSuccess(token) {
    localStorage.setItem('adminToken', token);
    setAdminToken(token);
    setView('admin');
  }

  function handleAdminLogout() {
    localStorage.removeItem('adminToken');
    setAdminToken(null);
    setView('landing');
  }

  if (view === 'landing')     return <LandingPage onSelectClient={handleSelectClient} onSelectAdmin={handleSelectAdmin} />;
  if (view === 'admin-login') return <AdminPasswordPage onLoginSuccess={handleLoginSuccess} onBack={() => setView('landing')} />;
  if (view === 'customer')    return <CustomerView onExit={() => setView('landing')} />;
  if (view === 'admin' && adminToken) return <AdminView token={adminToken} onLogout={handleAdminLogout} />;

  // Fallback (token cleared externally)
  return <LandingPage onSelectClient={handleSelectClient} onSelectAdmin={handleSelectAdmin} />;
}
