import React from "react";
import { useLocation } from "react-router-dom";

function Details() {
  const location = useLocation();
  const place = location.state;

  // Function to open Google Maps directions
  const openDirections = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lon}`;
    window.open(url, "_blank");
  };

  // If no data (safety)
  if (!place) {
    return <h2>No place data found</h2>;
  }

  return (
    <div style={{ textAlign: "center", marginTop: "40px" }}>
      <h1>Place Details</h1>

      <h2>{place.tags?.name || "No Name"}</h2>

      <p><b>Latitude:</b> {place.lat}</p>
      <p><b>Longitude:</b> {place.lon}</p>
      <p><b>Type:</b> {place.tags?.amenity}</p>

      <br />

      <button onClick={openDirections}>
        🚗 Get Directions
      </button>
    </div>
  );
}

export default Details;