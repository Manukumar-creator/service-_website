import React, { useState } from "react";
import axios from "axios";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";

function App() {
  const [location, setLocation] = useState(null);
  const [places, setPlaces] = useState([]);
  const [type, setType] = useState("hospital");
  const [favorites, setFavorites] = useState([]);
  const [darkMode, setDarkMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const toggleDarkMode = () => setDarkMode(!darkMode);

  // 📍 LOCATION
  const getLocation = () => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;

        setLocation({ lat, lon });
        fetchPlaces(lat, lon, type);
      },
      () => alert("Enable location permission")
    );
  };

  // 📏 DISTANCE
  const getDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;

    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  };

  // 📡 FETCH
  const fetchPlaces = async (lat, lon, selectedType) => {
    setLoading(true);

    const query = `
      [out:json];
      node["amenity"="${selectedType}"](around:10000,${lat},${lon});
      out;
    `;

    try {
      const res = await axios.post(
        "https://overpass-api.de/api/interpreter",
        query,
        { headers: { "Content-Type": "text/plain" } }
      );

      setPlaces(res.data.elements || []);
    } catch (err) {
      setPlaces([]);
    }

    setLoading(false);
  };

  // 🧭 DIRECTIONS
  const openDirections = (p) => {
    if (!location) return;

    window.open(
      `https://www.google.com/maps/dir/${location.lat},${location.lon}/${p.lat},${p.lon}`,
      "_blank"
    );
  };

  // 📞 PHONE
  const getPhone = (p) =>
    p.tags?.phone || p.tags?.["contact:phone"] || null;

  const call = (phone) => {
    window.location.href = `tel:${phone}`;
  };

  return (
    <div
      style={{
        fontFamily: "Arial",
        background: darkMode ? "#0f0f0f" : "#f5f6f8",
        color: darkMode ? "white" : "#111",
        minHeight: "100vh",
      }}
    >
      {/* HEADER */}
      <div
        style={{
          position: "sticky",
          top: 0,
          zIndex: 10,
          background: darkMode ? "#111" : "white",
          padding: "12px 15px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
        }}
      >
        <h2 style={{ margin: 0 }}>🚗 Smart Public Service Finder</h2>

        <div style={{ marginTop: 10 }}>
          <button onClick={toggleDarkMode}>
            {darkMode ? "🌞 Light" : "🌙 Dark"}
          </button>

          <button
            onClick={getLocation}
            style={{
              marginLeft: 10,
              background: "#2563eb",
              color: "white",
              padding: "6px 12px",
              borderRadius: 8,
              border: "none",
            }}
          >
            📍 Find Near Me
          </button>

          <select
            onChange={(e) => setType(e.target.value)}
            style={{ marginLeft: 10 }}
          >
            <option value="hospital">🏥 Hospital</option>
            <option value="restaurant">🍽 Restaurant</option>
            <option value="atm">🏧 ATM</option>
            <option value="police">👮 Police</option>
          </select>
        </div>

        {/* SEARCH */}
        <input
          placeholder="🔍 Search places..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            marginTop: 10,
            width: "95%",
            padding: 10,
            borderRadius: 10,
            border: "1px solid #ccc",
          }}
        />
      </div>

      {/* LOADING */}
      {loading && <p style={{ textAlign: "center" }}>Loading...</p>}

      {/* MAP */}
      {location && (
        <div style={{ padding: 10 }}>
          <MapContainer
            center={[location.lat, location.lon]}
            zoom={13}
            style={{
              height: "300px",
              width: "100%",
              borderRadius: 15,
            }}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

            <Marker position={[location.lat, location.lon]}>
              <Popup>You are here 📍</Popup>
            </Marker>

            {places.map((p) => (
              <Marker key={p.id} position={[p.lat, p.lon]}>
                <Popup>
                  <b>{p.tags?.name}</b>
                  <br />
                  <button onClick={() => openDirections(p)}>
                    🧭 Directions
                  </button>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      )}

      {/* RESULTS */}
      <div style={{ padding: 15 }}>
        <h3>📍 Nearby Places</h3>

        {places
          .filter((p) =>
            p.tags?.name?.toLowerCase().includes(searchTerm.toLowerCase())
          )
          .map((p) => (
            <div
              key={p.id}
              style={{
                background: darkMode ? "#1e1e1e" : "white",
                marginBottom: 12,
                padding: 12,
                borderRadius: 15,
                boxShadow: "0 3px 10px rgba(0,0,0,0.1)",
              }}
            >
              <h4 style={{ margin: 0 }}>
                {p.tags?.name || "Unknown Place"}
              </h4>

              {location && (
                <p style={{ margin: "5px 0", color: "#888" }}>
                  📏{" "}
                  {getDistance(
                    location.lat,
                    location.lon,
                    p.lat,
                    p.lon
                  ).toFixed(2)}{" "}
                  km away
                </p>
              )}

              {getPhone(p) && (
                <p style={{ margin: 0 }}>📞 {getPhone(p)}</p>
              )}

              <div style={{ marginTop: 8 }}>
                <button onClick={() => openDirections(p)}>
                  🧭 Route
                </button>

                {getPhone(p) && (
                  <button
                    onClick={() => call(getPhone(p))}
                    style={{
                      marginLeft: 8,
                      background: "green",
                      color: "white",
                    }}
                  >
                    📞 Call
                  </button>
                )}
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

export default App;