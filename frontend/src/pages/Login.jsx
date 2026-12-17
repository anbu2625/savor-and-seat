import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';

export default function Login() {
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [error,setError] = useState('');
  const [busy,setBusy] = useState(false);
  const navigate = useNavigate();
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const { data } = await API.post('/auth/login', { email, password });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      navigate(data.user.role === 'manager' ? '/manager' : '/dashboard', { replace: true });
    } catch (err) { setError(err.response?.data?.message || 'Unable to sign in. Please try again.'); }
    finally { setBusy(false); }
  };
  return <main className="page-wrap"><div className="page-inner">
    <Link className="back-link" to="/">← Back to home</Link>
    <section className="panel auth-card">
      <div className="eyebrow">Welcome back</div><div className="page-heading"><h1>Sign in</h1><p>Continue to your Savor &amp; Seat account.</p></div>
      <form onSubmit={submit}>
        <div className="field"><label htmlFor="email">Email address</label><input id="email" type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required/></div>
        <div className="field"><label htmlFor="password">Password</label><input id="password" type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required/></div>
        <div className="form-actions"><button className="button button-primary" disabled={busy}>{busy?'Signing in…':'Sign in'}</button></div>
      </form>
      {error && <div className="notice error" role="alert">{error}</div>}
      <p className="auth-foot">New here? <Link to="/register">Create an account</Link></p>
    </section>
  </div></main>;
}
