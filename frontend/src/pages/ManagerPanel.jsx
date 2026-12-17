import React, { useEffect, useState } from "react";
import axios from "axios";

function ManagerPanel() {
  const [reservations, setReservations] = useState([]);

  useEffect(() => {
    fetchReservations();
  }, []);

  const fetchReservations = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5000/api/reservations", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setReservations(res.data);
    } catch (error) {
      console.error("Failed to fetch reservations");
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `http://localhost:5000/api/reservations/${id}`,
        { status },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      fetchReservations();
    } catch (error) {
      console.error("Error updating status");
    }
  };

  return (
    <div style={{ textAlign: "center", marginTop: "40px" }}>
      <h2>👨‍💼 Manager Control Panel</h2>
      <table border="1" cellPadding="10" style={{ margin: "auto", marginTop: "20px" }}>
        <thead>
          <tr>
            <th>User ID</th>
            <th>Date</th>
            <th>Time</th>
            <th>Duration</th>
            <th>People</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {reservations.map((r) => (
            <tr key={r._id}>
              <td>{r.user}</td>
              <td>{r.date}</td>
              <td>{r.time}</td>
              <td>{r.duration} hrs</td>
              <td>{r.people}</td>
              <td>{r.status}</td>
              <td>
                {r.status === "Pending" ? (
                  <>
                    <button onClick={() => updateStatus(r._id, "Confirmed")}>✅ Confirm</button>{" "}
                    <button onClick={() => updateStatus(r._id, "Rejected")}>❌ Reject</button>
                  </>
                ) : (
                  <span>{r.status}</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <br />
      <button onClick={() => (window.location.href = "/dashboard")}>⬅ Back to Dashboard</button>
    </div>
  );
}

export default ManagerPanel;
