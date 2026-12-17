import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';

export default function Register() {
  const [form,setForm] = useState({name:'',email:'',password:''});
  const [error,setError] = useState('');
  const [message,setMessage] = useState('');
  const [busy,setBusy] = useState(false);
  const navigate = useNavigate();
  const change = (e) => setForm({...form,[e.target.name]:e.target.value});
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      const {data} = await API.post('/auth/register',form);
      setMessage(data.message || 'Account created.');
      setTimeout(() => navigate('/login'), 900);
    } catch(err) { setError(err.response?.data?.message || 'Unable to create account.'); }
    finally { setBusy(false); }
  };
  return <main className="page-wrap"><div className="page-inner">
    <Link className="back-link" to="/">← Back to home</Link>
    <section className="panel auth-card">
      <div className="eyebrow">Your next favourite table</div><div className="page-heading"><h1>Create account</h1><p>Join us to request and manage restaurant reservations.</p></div>
      <form onSubmit={submit}>
        <div className="field"><label htmlFor="name">Full name</label><input id="name" name="name" autoComplete="name" value={form.name} onChange={change} required maxLength="80"/></div>
        <div className="field"><label htmlFor="email">Email address</label><input id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={change} required/></div>
        <div className="field"><label htmlFor="password">Password (minimum 8 characters)</label><input id="password" name="password" type="password" autoComplete="new-password" minLength="8" value={form.password} onChange={change} required/></div>
        <div className="form-actions"><button className="button button-primary" disabled={busy}>{busy?'Creating…':'Create account'}</button></div>
      </form>
      {error && <div className="notice error" role="alert">{error}</div>}
      {message && <div className="notice success" role="status">{message}</div>}
      <p className="auth-foot">Already have an account? <Link to="/login">Sign in</Link></p>
    </section>
  </div></main>;
}
