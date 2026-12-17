import React, { useEffect, useState } from "react";
import axios from "axios";

const ReservationPage = () => {
  const [vegHotels, setVegHotels] = useState([]);
  const [nonVegHotels, setNonVegHotels] = useState([]);
  const [bothHotels, setBothHotels] = useState([]);
  const [hotel, setHotel] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [members, setMembers] = useState(1);
  const [hours, setHours] = useState(1);
  const [message, setMessage] = useState("");

  useEffect(() => {
    axios.get("/api/hotels?type=veg").then(res => setVegHotels(res.data));
    axios.get("/api/hotels?type=nonveg").then(res => setNonVegHotels(res.data));
    axios.get("/api/hotels?type=both").then(res => setBothHotels(res.data));
  }, []);

  const handleReserve = async () => {
    if (!hotel || !date || !time) {
      setMessage("Please fill all fields");
      return;
    }
    try {
      await axios.post("/api/reservations", { hotel, date, time, members, hours });
      setMessage("Reservation confirmed!");
    } catch (err) {
      setMessage("Failed to reserve. Try again.");
    }
  };

  const renderOptions = (hotelsArray) =>
    hotelsArray.map(h => (
      <option key={h.id} value={h.name}>{h.name}</option>
    ));

  return (
    <div className="container">
      <h1>Make a Reservation</h1>
      <label>Veg Hotels</label>
      <select value={hotel} onChange={(e) => setHotel(e.target.value)}>
        <option value="">Select a Veg Hotel</option>
        {renderOptions(vegHotels)}
      </select>

      <label>Non-Veg Hotels</label>
      <select value={hotel} onChange={(e) => setHotel(e.target.value)}>
        <option value="">Select a Non-Veg Hotel</option>
        {renderOptions(nonVegHotels)}
      </select>

      <label>Both Hotels</label>
      <select value={hotel} onChange={(e) => setHotel(e.target.value)}>
        <option value="">Select a Mixed Hotel</option>
        {renderOptions(bothHotels)}
      </select>

      <label>Date</label>
      <input type="date" value={date} onChange={e => setDate(e.target.value)} />

      <label>Time</label>
      <input type="time" value={time} onChange={e => setTime(e.target.value)} />

      <label>Number of Members</label>
      <input type="number" min="1" value={members} onChange={e => setMembers(e.target.value)} />

      <label>Duration (hours)</label>
      <input type="number" min="1" value={hours} onChange={e => setHours(e.target.value)} />

      <button onClick={handleReserve}>Confirm Reservation</button>
      {message && <p style={{ marginTop: "15px", fontWeight: "bold" }}>{message}</p>}
    </div>
  );
};

export default ReservationPage;
