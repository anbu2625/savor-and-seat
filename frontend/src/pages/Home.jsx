import React, { useEffect, useState } from "react";
import API from "../services/api";
import { Link } from "react-router-dom";

function Home() {
  const [hotels, setHotels] = useState([]);

  useEffect(() => {
    API.get("/hotels")
      .then((res) => setHotels(res.data))
      .catch((err) => console.log(err));
  }, []);

  return (
    <div className="container">
      <h1>Available Hotels</h1>
      {hotels.map((hotel) => (
        <div key={hotel.id} className="hotel-card">
          <div>
            <img
              src={hotel.inside_image || "https://via.placeholder.com/120x80"}
              alt={hotel.name}
            />
            <img
              src={hotel.outside_image || "https://via.placeholder.com/120x80"}
              alt={hotel.name}
            />
          </div>
          <div>
            <h2>{hotel.name}</h2>
            <p>
              <strong>Menu:</strong> {hotel.menu.join(", ")}
            </p>
            <Link to="/make-reservation">
              <button>Reserve</button>
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}

export default Home;
