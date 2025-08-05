import React, { useState } from 'react';
import { login } from '../api';

export default function Login({ onLogin }) {
  const [form, setForm] = useState({ email: '', password: '' });
  const submit = async (e) => {
    e.preventDefault();
    const res = await login(form);
    if (res.data.token) onLogin(res.data.token, res.data.user);
  };
  return (
    <form onSubmit={submit} className="card">
      <h3>Login</h3>
      <input placeholder="Email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
      <input placeholder="Password" type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/>
      <button>Login</button>
    </form>
  );
}
