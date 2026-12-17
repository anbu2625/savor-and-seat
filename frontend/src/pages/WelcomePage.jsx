import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';

export default function WelcomePage() {
  const [restaurants, setRestaurants] = useState([]);
  useEffect(() => { API.get('/hotels').then((res) => setRestaurants(res.data)).catch(() => {}); }, []);
  const signedIn = Boolean(localStorage.getItem('token'));
  return (
    <main className="site-shell">
      <header className="topbar">
        <Link className="brand" to="/"><span className="brand-mark">✦</span> SAVOR &amp; SEAT</Link>
        <nav className="nav-actions">
          <a className="nav-link" href="#restaurants">Restaurants</a>
          {signedIn ? <Link className="button button-primary" to="/dashboard">My account</Link> : <>
            <Link className="nav-link" to="/login">Sign in</Link>
            <Link className="button button-primary" to="/register">Get started</Link>
          </>}
        </nav>
      </header>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">A table worth gathering around</div>
          <h1>Good food.<br/><em>Beautiful moments.</em></h1>
          <p>Discover a table that feels just right. Explore our handpicked dining spaces and request your reservation in a few simple steps.</p>
          <div className="hero-actions">
            <Link className="button button-primary" to={signedIn ? '/reserve' : '/register'}>Reserve your table <span>↗</span></Link>
            <a className="button button-ghost" href="#restaurants">Explore restaurants</a>
          </div>
          <div className="hero-note">
            <div><strong>01</strong>Choose your place</div>
            <div><strong>02</strong>Pick your time</div>
            <div><strong>03</strong>Enjoy the moment</div>
          </div>
        </div>
        <div className="hero-art" aria-label="Elegant restaurant interior">
          <div className="orbit"/>
          <img className="hero-image" src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1300&q=90" alt="Warmly lit restaurant dining room"/>
          <div className="floating-card"><small>Make it memorable</small><strong>Your evening, reserved.</strong></div>
        </div>
      </section>
      <section className="section" id="restaurants">
        <div className="section-heading">
          <div><div className="eyebrow">Find your flavour</div><h2>Places to savour</h2></div>
          <p style={{color:'var(--muted)',maxWidth:330,lineHeight:1.7,fontSize:13}}>Thoughtful spaces, inviting menus and a table ready for your next occasion.</p>
        </div>
        <div className="restaurant-grid">
          {restaurants.map((item) => (
            <article className="restaurant-card" key={item.id}>
              <img src={item.image} alt={item.name}/>
              <div className="restaurant-card-body">
                <div className="tag">{item.type} · {item.price}</div>
                <h3>{item.name}</h3>
                <p>{item.description}</p>
                <Link className="back-link" to={signedIn ? '/reserve' : '/register'}>Discover &amp; reserve ↗</Link>
              </div>
            </article>
          ))}
        </div>
      </section>
      <footer className="footer"><span>© {new Date().getFullYear()} Savor &amp; Seat</span><span>Made for good food and better company.</span></footer>
    </main>
  );
}
