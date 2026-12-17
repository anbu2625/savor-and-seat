
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';

const getLocalToday = () => {
  const today = new Date();
  const localDate = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
  );

  return localDate.toISOString().slice(0, 10);
};

export default function MakeReservation() {
  const navigate = useNavigate();

  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(false);

  const [form, setForm] = useState({
    hotelId: '',
    date: '',
    time: '19:00',
    hours: '1',
    members: '2',
  });

  const [notice, setNotice] = useState({
    type: '',
    text: '',
  });

  useEffect(() => {
    let active = true;

    const loadHotels = async () => {
      try {
        const response = await API.get('/hotels');

        const data = response.data;

        const restaurantList = Array.isArray(data)
          ? data
          : Array.isArray(data?.hotels)
            ? data.hotels
            : [];

        if (!active) return;

        setHotels(restaurantList);

        if (restaurantList.length > 0) {
          setForm((previous) => ({
            ...previous,
            hotelId: String(restaurantList[0].id),
          }));
        } else {
          setNotice({
            type: 'error',
            text: 'No restaurants are currently available.',
          });
        }
      } catch (error) {
        console.error('Restaurant loading error:', error);

        if (active) {
          setNotice({
            type: 'error',
            text:
              error.response?.data?.message ||
              'Unable to load restaurants. Please check the backend.',
          });
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadHotels();

    return () => {
      active = false;
    };
  }, []);

  const selected = hotels.find(
    (hotel) => String(hotel.id) === String(form.hotelId)
  );

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setNotice({
      type: '',
      text: '',
    });
  };

  const validateForm = () => {
    if (!selected || !selected.id || !selected.name) {
      return 'Please select a valid restaurant.';
    }

    if (!form.date || !form.time) {
      return 'Please select a reservation date and time.';
    }

    const people = Number(form.members);
    const duration = Number(form.hours);

    if (!Number.isInteger(people) || people < 1 || people > 30) {
      return 'Number of guests must be between 1 and 30.';
    }

    if (
      !Number.isInteger(duration) ||
      duration < 1 ||
      duration > 4
    ) {
      return 'Duration must be between 1 and 4 hours.';
    }

    if (form.date < getLocalToday()) {
      return 'Please choose today or a future date.';
    }

    const requestedDateTime = new Date(
      `${form.date}T${form.time}:00`
    );

    if (
      Number.isNaN(requestedDateTime.getTime()) ||
      requestedDateTime.getTime() <= Date.now()
    ) {
      return 'Please choose a future reservation date and time.';
    }

    return '';
  };

  const checkAvailability = async () => {
    const validationMessage = validateForm();

    if (validationMessage) {
      setNotice({
        type: 'error',
        text: validationMessage,
      });
      return;
    }

    setChecking(true);
    setNotice({
      type: '',
      text: '',
    });

    try {
      const response = await API.get('/reservations/availability', {
        params: {
          hotelId: String(selected.id),
          date: form.date,
          time: form.time,
          hours: Number(form.hours),
        },
      });

      setNotice({
        type: response.data.available ? 'success' : 'error',
        text: response.data.message,
      });
    } catch (error) {
      console.error('Availability error:', error);

      setNotice({
        type: 'error',
        text:
          error.response?.data?.message ||
          'Unable to check availability.',
      });
    } finally {
      setChecking(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (busy) return;

    const validationMessage = validateForm();

    if (validationMessage) {
      setNotice({
        type: 'error',
        text: validationMessage,
      });
      return;
    }

    const payload = {
      hotelId: String(selected.id),
      hotelName: String(selected.name),
      hotelType: selected.type || 'Multi-Cuisine',
      date: form.date,
      time: form.time,
      hours: Number(form.hours),
      members: Number(form.members),
    };

    console.log('RESERVATION PAYLOAD:', payload);

    setBusy(true);
    setNotice({
      type: '',
      text: '',
    });

    try {
      const response = await API.post('/reservations', payload);

      console.log('RESERVATION RESPONSE:', response.data);

      setNotice({
        type: 'success',
        text:
          response.data.message ||
          'Reservation submitted successfully. Waiting for admin approval.',
      });

      setTimeout(() => {
        navigate('/my-reservations');
      }, 1500);
    } catch (error) {
      console.error('Reservation submission error:', error);
      console.error('Backend response:', error.response?.data);
      console.error('HTTP status:', error.response?.status);

      setNotice({
        type: 'error',
        text:
          error.response?.data?.message ||
          'Unable to create reservation. Please try again.',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="page-wrap">
      <div className="page-inner">
        <Link className="back-link" to="/dashboard">
          ← Back to Dashboard
        </Link>

        <section className="auth-card reservation-card">
          <h1>Make a Reservation</h1>

          <p>
            Choose your restaurant, reservation date, time,
            and number of guests.
          </p>

          {loading ? (
            <p>Loading restaurants...</p>
          ) : hotels.length === 0 ? (
            <p>No restaurants are currently available.</p>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="hotelId">Restaurant</label>

                  <select
                    id="hotelId"
                    name="hotelId"
                    value={form.hotelId}
                    onChange={handleChange}
                    required
                  >
                    {hotels.map((hotel) => (
                      <option
                        key={hotel.id}
                        value={String(hotel.id)}
                      >
                        {hotel.name}
                      </option>
                    ))}
                  </select>
                </div>

                {selected && (
                  <div className="field">
                    <label>Restaurant details</label>
                    <p>
                      {selected.cuisine || selected.type || 'Multi-Cuisine'}
                      {selected.price ? ` · ${selected.price}` : ''}
                    </p>
                  </div>
                )}

                <div className="field">
                  <label htmlFor="date">Reservation date</label>

                  <input
                    id="date"
                    name="date"
                    type="date"
                    min={getLocalToday()}
                    value={form.date}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="field">
                  <label htmlFor="time">Start time</label>

                  <input
                    id="time"
                    name="time"
                    type="time"
                    value={form.time}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="field">
                  <label htmlFor="members">Number of guests</label>

                  <input
                    id="members"
                    name="members"
                    type="number"
                    min="1"
                    max="30"
                    value={form.members}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="field">
                  <label htmlFor="hours">Duration</label>

                  <select
                    id="hours"
                    name="hours"
                    value={form.hours}
                    onChange={handleChange}
                    required
                  >
                    <option value="1">1 hour</option>
                    <option value="2">2 hours</option>
                    <option value="3">3 hours</option>
                    <option value="4">4 hours</option>
                  </select>
                </div>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="button button-ghost"
                  onClick={checkAvailability}
                  disabled={busy || checking || !selected}
                >
                  {checking ? 'Checking...' : 'Check Availability'}
                </button>

                <button
                  type="submit"
                  className="button button-primary"
                  disabled={busy || checking || !selected}
                >
                  {busy ? 'Submitting...' : 'Request Reservation'}
                </button>
              </div>
            </form>
          )}

          {notice.text && (
            <div
              className={`notice ${notice.type}`}
              role="status"
              aria-live="polite"
            >
              {notice.text}
            </div>
          )}

          <p className="auth-foot">
            Your reservation will remain Pending until an admin
            approves or cancels your request.
          </p>
        </section>
      </div>
    </main>
  );
}
