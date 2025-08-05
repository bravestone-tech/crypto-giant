import React, { useState } from 'react';
import Login from './components/Login.jsx';
import Register from './components/Register.jsx';
import Dashboard from './components/Dashboard.jsx';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || null);

  const onLogin = (token, user) => {
    setToken(token); setUser(user);
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  };
  const onLogout = () => {
    setToken(null); setUser(null);
    localStorage.removeItem('token'); localStorage.removeItem('user');
  };

  if (!token) {
    return (
      <div className="auth-root">
        <h1>Crypto-Giant (Demo Broker)</h1>
        <div className="auth-forms">
          <Register onLogin={onLogin} />
          <Login onLogin={onLogin} />
        </div>
      </div>
    );
  }

  return <Dashboard token={token} user={user} onLogout={onLogout} />;
}
