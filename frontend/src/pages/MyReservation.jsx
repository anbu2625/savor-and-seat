
import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';

export default function MyReservation() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);

  // Load customer reservations
  const loadReservations = useCallback(async () => {
    try {
      const { data } = await API.get('/reservations/my');

      // Backend returns { success: true, reservations: [...] }
      const reservations = Array.isArray(data)
        ? data
        : Array.isArray(data?.reservations)
          ? data.reservations
          : [];

      setItems(reservations);
      setError('');
    } catch (err) {
      console.error('Reservation loading error:', err);

      setItems([]);
      setError(
        err.response?.data?.message ||
        'Could not load your reservations. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial loading and automatic refresh
  useEffect(() => {
    loadReservations();

    const timer = setInterval(() => {
      loadReservations();
    }, 10000);

    return () => clearInterval(timer);
  }, [loadReservations]);

  // Cancel reservation
  const cancelReservation = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this reservation?'
    );

    if (!confirmed) return;

    try {
      setCancellingId(id);

      await API.delete(`/reservations/${id}`);

      alert('Reservation cancelled successfully.');

      await loadReservations();
    } catch (err) {
      console.error('Cancellation error:', err);

      alert(
        err.response?.data?.message ||
        'Unable to cancel reservation. Please try again.'
      );
    } finally {
      setCancellingId(null);
    }
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return 'N/A';

    const parsedDate = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) return date;

    return parsedDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  // Format time
  const formatTime = (time) => {
    if (!time) return 'N/A';

    const [hours, minutes] = time.split(':');
    const date = new Date();

    date.setHours(Number(hours), Number(minutes), 0, 0);

    return date.toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  // Status styling
  const getStatusClass = (status) => {
    switch (status?.toLowerCase()) {
      case 'confirmed':
        return 'confirmed';

      case 'cancelled':
        return 'cancelled';

      case 'pending':
        return 'pending';

      default:
        return 'pending';
    }
  };

  return (
    <main className="page-wrap">
      <div className="page-inner">

        <Link className="back-link" to="/dashboard">
          ← Dashboard
        </Link>

        <div className="page-heading">
          <div className="eyebrow">Your bookings</div>

          <h1>My Reservations</h1>

          <p>
            View your restaurant reservation requests and
            check their latest status.
          </p>
        </div>

        <section className="panel">

          <div className="reservation-header">
            <h2>Reservation History</h2>

            <button
              type="button"
              className="button button-ghost"
              onClick={loadReservations}
              disabled={loading}
            >
              {loading ? 'Loading...' : 'Refresh'}
            </button>
          </div>

          {loading && (
            <p className="reservation-message">
              Loading your reservations...
            </p>
          )}

          {!loading && error && (
            <div className="notice error" role="alert">
              {error}
            </div>
          )}

          {!loading && !error && items.length === 0 && (
            <div className="reservation-empty">
              <h3>No reservations found</h3>

              <p>
                You haven't made any restaurant reservations yet.
              </p>

              <Link
                to="/make-reservation"
                className="button button-primary"
              >
                Make a Reservation
              </Link>
            </div>
          )}

          {!loading && !error && Array.isArray(items) && items.length > 0 && (
            <div className="reservation-list">

              {items.map((reservation) => {
                const id = reservation._id || reservation.id;
                const status = reservation.status || 'Pending';

                return (
                  <article
                    className="reservation-card"
                    key={id}
                  >

                    <div className="reservation-card-top">

                      <div>
                        <h3>
                          {reservation.hotelName || 'Restaurant'}
                        </h3>

                        <p className="reservation-type">
                          {reservation.hotelType || 'Restaurant'}
                        </p>
                      </div>

                      <span
                        className={`status-badge ${getStatusClass(status)}`}
                      >
                        {status}
                      </span>

                    </div>

                    <div className="reservation-details">

                      <div>
                        <strong>Date</strong>
                        <span>{formatDate(reservation.date)}</span>
                      </div>

                      <div>
                        <strong>Time</strong>
                        <span>{formatTime(reservation.time)}</span>
                      </div>

                      <div>
                        <strong>Guests</strong>
                        <span>{reservation.members ?? 'N/A'}</span>
                      </div>

                      <div>
                        <strong>Duration</strong>
                        <span>
                          {reservation.hours
                            ? `${reservation.hours} hour(s)`
                            : 'N/A'}
                        </span>
                      </div>

                    </div>

                    <div className="reservation-footer">

                      <small>
                        Reference: {id || 'N/A'}
                      </small>

                      {status.toLowerCase() === 'pending' && id && (
                        <button
                          type="button"
                          className="button button-danger"
                          onClick={() => cancelReservation(id)}
                          disabled={cancellingId === id}
                        >
                          {cancellingId === id
                            ? 'Cancelling...'
                            : 'Cancel Reservation'}
                        </button>
                      )}

                    </div>

                  </article>
                );
              })}

            </div>
          )}

        </section>
      </div>
    </main>
  );
}
