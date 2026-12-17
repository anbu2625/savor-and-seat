
import mongoose from 'mongoose';

const reservationSchema = new mongoose.Schema(
  {
    hotelType: {
      type: String,
      default: 'Multi-Cuisine',
      trim: true,
    },

    hotelId: {
      type: String,
      required: [true, 'Restaurant ID is required.'],
      trim: true,
      index: true,
    },

    hotelName: {
      type: String,
      required: [true, 'Restaurant name is required.'],
      trim: true,
    },

    userId: {
      type: String,
      required: [true, 'User ID is required.'],
      index: true,
    },

    userName: {
      type: String,
      default: 'Customer',
      trim: true,
    },

    userEmail: {
      type: String,
      default: '',
      trim: true,
    },

    date: {
      type: String,
      required: [true, 'Reservation date is required.'],
      match: /^\d{4}-\d{2}-\d{2}$/,
    },

    time: {
      type: String,
      required: [true, 'Reservation time is required.'],
      match: /^([01]\d|2[0-3]):[0-5]\d$/,
    },

    members: {
      type: Number,
      required: [true, 'Number of guests is required.'],
      min: 1,
      max: 30,
    },

    hours: {
      type: Number,
      required: [true, 'Reservation duration is required.'],
      min: 1,
      max: 4,
    },

    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Cancelled'],
      default: 'Pending',
    },
  },
  {
    timestamps: true,
  }
);

const Reservation = mongoose.model(
  'Reservation',
  reservationSchema
);

export default Reservation;
