import Reservation from "../models/Reservation.js";
import Penalty from "../models/Penalty.js";

// This job should run periodically (e.g., using cron)
export const checkNoShow = async () => {
  const now = new Date();
  const reservations = await Reservation.find({ status: "pending", date: { $lt: now } }).populate("user");

  for (const res of reservations) {
    // Mark reservation as cancelled
    res.status = "cancelled";
    await res.save();

    // Add a penalty for the user
    await Penalty.create({
      user: res.user._id,
      amount: 50, // penalty amount
      reason: "No-show reservation"
    });

    console.log(`No-show penalty added for user: ${res.user.name}`);
  }
};

// Optional: run every hour
// setInterval(checkNoShow, 60 * 60 * 1000);
