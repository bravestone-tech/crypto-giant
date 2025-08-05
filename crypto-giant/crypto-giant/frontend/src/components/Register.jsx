import React, { useState } from 'react';
import { register } from '../api';

export default function Register({ onLogin }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const submit = async (e) => {
    e.preventDefault();
    const res = await register(form);
    if (res.data.token) onLogin(res.data.token, res.data.user);
  };
  return (
    <form onSubmit={submit} className="card">
      <h3>Register</h3>
      <input placeholder="Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>
      <input placeholder="Email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
      <input placeholder="Password" type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/>
      <button>Register</button>
    </form>
  );
}
