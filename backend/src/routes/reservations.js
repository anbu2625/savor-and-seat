
import express from 'express';
import mongoose from 'mongoose';

import Reservation from '../models/Reservation.js';
import User from '../models/User.js';

import authMiddleware, {
  managerOnly,
} from '../middlewares/auth.js';

import { sendManagerReservationEmail } from '../utils/email.js';

const router = express.Router();

const ACTIVE_STATUSES = ['Pending', 'Confirmed'];

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isValidDate(date) {
  if (typeof date !== 'string' || !DATE_PATTERN.test(date)) {
    return false;
  }

  const parsed = new Date(`${date}T00:00:00.000Z`);

  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === date
  );
}

function toMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

async function hasConflict({
  hotelId,
  date,
  time,
  hours,
  excludeId,
}) {
  const query = {
    hotelId: String(hotelId),
    date,
    status: { $in: ACTIVE_STATUSES },
  };

  if (excludeId) {
    query._id = { $ne: excludeId };
  }

  const existingReservations = await Reservation.find(query)
    .select('time hours');

  const requestedStart = toMinutes(time);
  const requestedEnd = requestedStart + Number(hours) * 60;

  return existingReservations.some((reservation) => {
    const existingStart = toMinutes(reservation.time);
    const existingEnd =
      existingStart + Number(reservation.hours) * 60;

    return (
      requestedStart < existingEnd &&
      existingStart < requestedEnd
    );
  });
}

// GET /api/reservations/availability
router.get('/availability', async (req, res) => {
  try {
    const {
      hotelId,
      date,
      time,
      hours = '1',
    } = req.query;

    if (
      !hotelId ||
      !isValidDate(date) ||
      typeof time !== 'string' ||
      !TIME_PATTERN.test(time)
    ) {
      return res.status(400).json({
        available: false,
        message: 'Please select a valid restaurant, date and time.',
      });
    }

    const duration = Number(hours);

    if (
      !Number.isInteger(duration) ||
      duration < 1 ||
      duration > 4
    ) {
      return res.status(400).json({
        available: false,
        message: 'Duration must be between 1 and 4 hours.',
      });
    }

    const available = !(await hasConflict({
      hotelId,
      date,
      time,
      hours: duration,
    }));

    return res.status(200).json({
      success: true,
      available,
      message: available
        ? 'This time is currently available.'
        : 'This time is already reserved. Please choose another time.',
    });
  } catch (error) {
    console.error('Availability error:', error);

    return res.status(500).json({
      available: false,
      message: 'Unable to check availability.',
    });
  }
});

// Authentication required for all routes below.
router.use(authMiddleware);

// POST /api/reservations
router.post('/', async (req, res) => {
  try {
    const {
      hotelType,
      hotelId,
      hotelName,
      date,
      time,
      members,
      hours,
    } = req.body || {};

    const people = Number(members);
    const duration = Number(hours);

    if (
      typeof hotelId !== 'string' ||
      !hotelId.trim() ||
      typeof hotelName !== 'string' ||
      !hotelName.trim() ||
      !isValidDate(date) ||
      typeof time !== 'string' ||
      !TIME_PATTERN.test(time) ||
      !Number.isInteger(people) ||
      people < 1 ||
      people > 30 ||
      !Number.isInteger(duration) ||
      duration < 1 ||
      duration > 4
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide valid reservation details.',
      });
    }

    if (!req.user?.id) {
      return res.status(401).json({
        success: false,
        message: 'Your login session is invalid. Please log in again.',
      });
    }

    const requestedDate = new Date(`${date}T${time}:00`);

    if (
      Number.isNaN(requestedDate.getTime()) ||
      requestedDate.getTime() <= Date.now()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please choose a future reservation date and time.',
      });
    }

    const conflict = await hasConflict({
      hotelId,
      date,
      time,
      hours: duration,
    });

    if (conflict) {
      return res.status(409).json({
        success: false,
        message:
          'This restaurant already has a reservation during this time. Please choose another time.',
      });
    }

    const reservation = await Reservation.create({
      hotelType: hotelType || 'Multi-Cuisine',
      hotelId: hotelId.trim(),
      hotelName: hotelName.trim(),
      userId: String(req.user.id),
      userName: req.user.name || 'Customer',
      userEmail: req.user.email || '',
      date,
      time,
      members: people,
      hours: duration,
      status: 'Pending',
    });

    return res.status(201).json({
      success: true,
      message:
        'Reservation request created successfully. Waiting for admin approval.',
      reservation,
    });
  } catch (error) {
    console.error('Create reservation error:', error);

    if (error instanceof mongoose.Error.ValidationError) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Unable to create reservation.',
    });
  }
});

// GET /api/reservations/my
router.get('/my', async (req, res) => {
  try {
    const reservations = await Reservation.find({
      userId: String(req.user.id),
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      reservations,
    });
  } catch (error) {
    console.error('My reservations error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to load your reservations.',
    });
  }
});

// GET /api/reservations
router.get('/', managerOnly, async (_req, res) => {
  try {
    const reservations = await Reservation.find()
      .sort({ date: 1, time: 1 });

    const userIds = [
      ...new Set(
        reservations
          .map((reservation) => reservation.userId)
          .filter((id) => mongoose.isValidObjectId(id))
      ),
    ];

    const users = userIds.length
      ? await User.find({
          _id: { $in: userIds },
        }).select('name email')
      : [];

    const userMap = new Map(
      users.map((user) => [user._id.toString(), user])
    );

    const result = reservations.map((reservation) => {
      const user = userMap.get(String(reservation.userId));

      return {
        ...reservation.toObject(),
        userName: user?.name || reservation.userName,
        userEmail: user?.email || reservation.userEmail,
      };
    });

    return res.status(200).json({
      success: true,
      reservations: result,
    });
  } catch (error) {
    console.error('Manager reservations error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to load reservations.',
    });
  }
});

// GET /api/reservations/:id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: 'Invalid reservation ID.',
      });
    }

    const reservation = await Reservation.findById(id);

    if (!reservation) {
      return res.status(404).json({
        message: 'Reservation not found.',
      });
    }

    if (
      req.user.role !== 'manager' &&
      String(reservation.userId) !== String(req.user.id)
    ) {
      return res.status(403).json({
        message: 'You cannot view this reservation.',
      });
    }

    return res.status(200).json(reservation);
  } catch (error) {
    console.error('Get reservation error:', error);

    return res.status(500).json({
      message: 'Unable to load reservation.',
    });
  }
});

// PUT /api/reservations/:id/status
router.put('/:id/status', managerOnly, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: 'Invalid reservation ID.',
      });
    }

    if (!['Confirmed', 'Cancelled'].includes(status)) {
      return res.status(400).json({
        message: 'Status must be Confirmed or Cancelled.',
      });
    }

    const reservation = await Reservation.findById(id);

    if (!reservation) {
      return res.status(404).json({
        message: 'Reservation not found.',
      });
    }

    if (reservation.status === 'Cancelled') {
      return res.status(400).json({
        message: 'This reservation is already cancelled.',
      });
    }

    reservation.status = status;
    await reservation.save();

    return res.status(200).json({
      success: true,
      message: `Reservation ${status.toLowerCase()} successfully.`,
      reservation,
    });
  } catch (error) {
    console.error('Update reservation status error:', error);

    return res.status(500).json({
      message: 'Unable to update reservation status.',
    });
  }
});

// DELETE /api/reservations/:id
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: 'Invalid reservation ID.',
      });
    }

    const reservation = await Reservation.findById(id);

    if (!reservation) {
      return res.status(404).json({
        message: 'Reservation not found.',
      });
    }

    if (
      req.user.role !== 'manager' &&
      String(reservation.userId) !== String(req.user.id)
    ) {
      return res.status(403).json({
        message: 'You cannot cancel this reservation.',
      });
    }

    if (reservation.status === 'Cancelled') {
      return res.status(400).json({
        message: 'Reservation is already cancelled.',
      });
    }

    reservation.status = 'Cancelled';
    await reservation.save();

    return res.status(200).json({
      success: true,
      message: 'Reservation cancelled successfully.',
      reservation,
    });
  } catch (error) {
    console.error('Cancel reservation error:', error);

    return res.status(500).json({
      message: 'Unable to cancel reservation.',
    });
  }
});

export default router;
