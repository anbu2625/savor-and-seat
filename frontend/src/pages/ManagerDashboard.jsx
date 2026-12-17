
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';

export default function ManagerDashboard() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busyId, setBusyId] = useState('');

  const navigate = useNavigate();

  const load = useCallback(async () => {
    try {
      const { data } = await API.get('/reservations');

      // Your backend returns { success: true, reservations: [...] }
      setItems(
        Array.isArray(data?.reservations)
          ? data.reservations
          : []
      );

      setError('');
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load manager reservations.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();

    const timer = setInterval(load, 5000);
    return () => clearInterval(timer);
  }, [load]);

  const stats = useMemo(() => ({
    total: items.length,
    pending: items.filter(x => x.status === 'Pending').length,
    confirmed: items.filter(x => x.status === 'Confirmed').length,
    cancelled: items.filter(x => x.status === 'Cancelled').length
  }), [items]);

  const update = async (id, status) => {
    const action = status === 'Confirmed' ? 'confirm' : 'cancel';

    if (!window.confirm(`Do you want to ${action} this reservation?`)) {
      return;
    }

    try {
      setBusyId(id);
      setError('');
      setMessage('');

      const { data } = await API.put(
        `/reservations/${id}/status`,
        { status }
      );

      setMessage(data.message || `Reservation ${action}ed successfully.`);
      await load();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Could not update reservation.'
      );
    } finally {
      setBusyId('');
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login', { replace: true });
  };

  return (
    <main className="page-wrap">
      <div className="page-inner">

        <div className="dashboard-top">
          <div>
            <div className="eyebrow">Restaurant Management</div>
            <div className="page-heading" style={{ marginBottom: 0 }}>
              <h1>Manager Dashboard</h1>
              <p>Manage customer reservations and booking requests.</p>
            </div>
          </div>

          <div className="inline-actions">
            <Link className="button button-ghost" to="/">
              Website
            </Link>

            <button className="button button-ghost" onClick={logout}>
              Sign out
            </button>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat">
            <small>Total Reservations</small>
            <strong>{stats.total}</strong>
          </div>

          <div className="stat">
            <small>Pending</small>
            <strong>{stats.pending}</strong>
          </div>

          <div className="stat">
            <small>Confirmed</small>
            <strong>{stats.confirmed}</strong>
          </div>

          <div className="stat">
            <small>Cancelled</small>
            <strong>{stats.cancelled}</strong>
          </div>
        </div>

        <section className="panel">
          <div className="dashboard-top">
            <div>
              <div className="tag">Reservation Management</div>
              <h2 style={{
                font: '500 25px Playfair Display, serif',
                margin: '8px 0'
              }}>
                Customer Bookings
              </h2>
            </div>

            <button
              className="small-button"
              onClick={load}
              disabled={loading}
            >
              Refresh
            </button>
          </div>

          {message && (
            <div className="notice">{message}</div>
          )}

          {error && (
            <div className="notice error">{error}</div>
          )}

          {loading ? (
            <div className="loading">Loading reservations...</div>
          ) : items.length === 0 ? (
            <div className="empty-state">
              No reservations have been submitted yet.
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Restaurant</th>
                    <th>Date &amp; Time</th>
                    <th>Guests</th>
                    <th>Duration</th>
                    <th>Status</th>
                    <th>Decision</th>
                  </tr>
                </thead>

                <tbody>
                  {items.map(item => (
                    <tr key={item._id}>
                      <td>
                        {item.userName || 'Customer'}
                        <br />
                        <span style={{
                          color: 'var(--muted)',
                          fontSize: 11
                        }}>
                          {item.userEmail || ''}
                        </span>
                      </td>

                      <td>{item.hotelName}</td>

                      <td>
                        {item.date}
                        <br />
                        {item.time}
                      </td>

                      <td>{item.members}</td>
                      <td>{item.hours} hour(s)</td>

                      <td>
                        <span className={`status-pill ${item.status.toLowerCase()}`}>
                          {item.status}
                        </span>
                      </td>

                      <td>
                        {item.status === 'Pending' ? (
                          <div className="inline-actions">
                            <button
                              className="small-button"
                              disabled={busyId === item._id}
                              onClick={() => update(item._id, 'Confirmed')}
                            >
                              Confirm
                            </button>

                            <button
                              className="small-button"
                              disabled={busyId === item._id}
                              onClick={() => update(item._id, 'Cancelled')}
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          '—'
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
