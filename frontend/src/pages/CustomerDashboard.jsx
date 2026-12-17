import { useState, useEffect } from "react";
import axios from "axios";

export default function CustomerDashboard() {
  const [hotels, setHotels] = useState([]);
  const [selectedHotel, setSelectedHotel] = useState("");
  const [hotelDetails, setHotelDetails] = useState(null);
  const [tableId, setTableId] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [duration, setDuration] = useState(1);
  const [reservations, setReservations] = useState([]);
  const userId = localStorage.getItem("user_id"); // Assume user_id stored after login

  // Fetch all hotels
  useEffect(() => {
    axios.get("http://localhost:5000/api/hotels").then(res => setHotels(res.data));
    fetchReservations();
  }, []);

  // Fetch hotel details
  const fetchHotelDetails = (id) => {
    setSelectedHotel(id);
    axios.get(`http://localhost:5000/api/hotels/${id}`).then(res => setHotelDetails(res.data));
  };

  // Fetch customer reservations
  const fetchReservations = () => {
    axios.get(`http://localhost:5000/api/reservations/${userId}`)
      .then(res => setReservations(res.data));
  };

  // Make reservation
  const makeReservation = () => {
    if (!tableId || !date || !time || !duration) {
      alert("Fill all fields");
      return;
    }
    if (duration > 3) {
      alert("Max duration is 3 hours");
      return;
    }
    axios.post("http://localhost:5000/api/reservations", {
      user_id: userId,
      hotel_id: selectedHotel,
      table_id: tableId,
      date,
      time,
      duration
    }).then(res => {
      alert(res.data.message);
      fetchReservations();
    }).catch(err => alert(err.response.data.message));
  };

  return (
    <div className="p-8 bg-gray-100 min-h-screen">
      <h1 className="text-3xl font-bold mb-6">Customer Dashboard</h1>

      {/* Hotel Selection */}
      <div className="mb-6">
        <label className="font-semibold mr-2">Select Hotel:</label>
        <select value={selectedHotel} onChange={e => fetchHotelDetails(e.target.value)} className="border p-2 rounded">
          <option value="">-- Select --</option>
          {hotels.map(h => <option key={h._id} value={h._id}>{h.name}</option>)}
        </select>
      </div>

      {/* Reservation Form */}
      {hotelDetails && (
        <div className="bg-white p-6 rounded shadow mb-6">
          <h2 className="text-xl font-bold mb-4">{hotelDetails.hotel.name}</h2>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label>Table:</label>
              <select value={tableId} onChange={e => setTableId(e.target.value)} className="border p-2 rounded w-full">
                <option value="">-- Select Table --</option>
                {hotelDetails.tables.filter(t => t.status === "Available").map(t => (
                  <option key={t._id} value={t._id}>Table {t._id} (Seats: {t.capacity})</option>
                ))}
              </select>
            </div>
            <div>
              <label>Date:</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} className="border p-2 rounded w-full"/>
            </div>
            <div>
              <label>Time:</label>
              <input type="time" value={time} onChange={e => setTime(e.target.value)} className="border p-2 rounded w-full"/>
            </div>
            <div>
              <label>Duration (hours):</label>
              <input type="number" min="1" max="3" value={duration} onChange={e => setDuration(e.target.value)} className="border p-2 rounded w-full"/>
            </div>
          </div>
          <button onClick={makeReservation} className="bg-blue-500 text-white px-4 py-2 rounded">Book Table</button>

          {/* Hotel Images */}
          <div className="mt-6 grid grid-cols-2 gap-4">
            <img src={hotelDetails.hotel.inside_image} alt="Inside" className="rounded shadow"/>
            <img src={hotelDetails.hotel.outside_image} alt="Outside" className="rounded shadow"/>
          </div>

          {/* Menu */}
          <div className="mt-4">
            <h3 className="font-semibold mb-2">Menu:</h3>
            <ul className="list-disc pl-5">
              {hotelDetails.hotel.menu.map((item, idx) => <li key={idx}>{item}</li>)}
            </ul>
          </div>
        </div>
      )}

      {/* My Reservations */}
      <div className="bg-white p-6 rounded shadow">
        <h2 className="text-xl font-bold mb-4">My Reservations</h2>
        <table className="w-full text-left border">
          <thead>
            <tr>
              <th className="border p-2">Hotel</th>
              <th className="border p-2">Table</th>
              <th className="border p-2">Date</th>
              <th className="border p-2">Time</th>
              <th className="border p-2">Duration</th>
              <th className="border p-2">Status</th>
              <th className="border p-2">Reason</th>
            </tr>
          </thead>
          <tbody>
            {reservations.map(r => (
              <tr key={r._id}>
                <td className="border p-2">{r.hotel_id.name}</td>
                <td className="border p-2">{r.table_id._id}</td>
                <td className="border p-2">{r.date}</td>
                <td className="border p-2">{r.time}</td>
                <td className="border p-2">{r.duration}</td>
                <td className={`border p-2 font-bold ${r.status==="Approved"?"text-green-600":r.status==="Rejected"?"text-red-600":"text-yellow-600"}`}>{r.status}</td>
                <td className="border p-2">{r.reject_reason || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
