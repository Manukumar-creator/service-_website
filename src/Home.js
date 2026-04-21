import React, { useState, useEffect } from "react";
import axios from "axios";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { useNavigate } from "react-router-dom";

function Home() {
  const [location, setLocation] = useState(null);
  const [places, setPlaces] = useState([]);
  const [type, setType] = useState("hospital");
  const [favorites, setFavorites] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("favorites")) || [];
    setFavorites(saved);
  }, []);

  const getLocation = () => {
    navigator.geolocation.getCurrentPosition((position) => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;

      setLocation({ lat, lon });
      fetchPlaces(lat, lon, type);
    });
  };

  const fetchPlaces = async (lat, lon, selectedType) => {
    const query = `
      [out:json];
      node["amenity"="${selectedType}"](around:3000, ${lat}, ${lon});
      out;
    `;

    const url = "https://overpass-api.de/api/interpreter";

    const response = await axios.post(url, query);
    setPlaces(response.data.elements);
  };

  const addToFavorites = (place) => {
    const updated = [...favorites, place];
    setFavorites(updated);
    localStorage.setItem("favorites", JSON.stringify(updated));
  };

  const goToDetails = (place) => {
    navigate("/details", { state: place });
  };

  return (
    <div style={{ textAlign: "center" }}>
      <h1>Smart Finder 🚀</h1>

      <select onChange={(e) => setType(e.target.value)}>
        <option value="hospital">Hospital</option>
        <option value="restaurant">Restaurant</option>
        <option value="atm">ATM</option>
        <option value="police">Police</option>
      </select>

      <br /><br />

      <button onClick={getLocation}>Search</button>

      {location && (
        <MapContainer
          center={[location.lat, location.lon]}
          zoom={13}
          style={{ height: "400px" }}
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

          {places.map((place, i) => (
            <Marker key={i} position={[place.lat, place.lon]}>
              <Popup>
                {place.tags?.name}
                <br />
                <button onClick={() => goToDetails(place)}>View</button>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      )}

      <ul>
        {places.map((place, i) => (
          <li key={i}>
            {place.tags?.name}
            <button onClick={() => addToFavorites(place)}>❤️</button>
            <button onClick={() => goToDetails(place)}>Details</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Home;