import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const navigate = useNavigate();
  let user = {};
  try { user = JSON.parse(localStorage.getItem('user') || '{}'); } catch {}
  const logout = () => { localStorage.removeItem('token'); localStorage.removeItem('user'); navigate('/',{replace:true}); };
  return <main className="page-wrap"><div className="page-inner">
    <div className="dashboard-top"><div><div className="eyebrow">Your dining space</div><div className="page-heading" style={{marginBottom:0}}><h1>Welcome, {user.name || 'there'}.</h1><p>Your next good meal is just a few clicks away.</p></div></div><button className="button button-ghost" onClick={logout}>Sign out</button></div>
    <div className="restaurant-grid">
      <Link className="restaurant-card" to="/reserve"><div className="restaurant-card-body"><div className="tag">01 · Discover</div><h3>Book a table</h3><p>Choose your restaurant, date and preferred dining time.</p><span className="back-link">Start reservation ↗</span></div></Link>
      <Link className="restaurant-card" to="/my-reservations"><div className="restaurant-card-body"><div className="tag">02 · Your plans</div><h3>My reservations</h3><p>Review your requests and check their latest status.</p><span className="back-link">View reservations ↗</span></div></Link>
      <Link className="restaurant-card" to="/"><div className="restaurant-card-body"><div className="tag">03 · Explore</div><h3>Find a place</h3><p>Browse the restaurants available on Savor &amp; Seat.</p><span className="back-link">Explore restaurants ↗</span></div></Link>
    </div>
  </div></main>;
}
