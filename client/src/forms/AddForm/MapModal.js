import React, { useState, useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents,
  useMap,
} from "react-leaflet";
import { IoSearchSharp } from "react-icons/io5";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix leaflet icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

const MapModal = ({
  setMapVisible,
  setAddress,
  setMarkerPosition,
  setLoadingLocation,
}) => {
  const [position, setPosition] = useState([20.5937, 78.9629]);
  const [marker, setMarker] = useState(null);
  const [loading, setLoading] = useState(false);

  const [searchText, setSearchText] = useState("");
  const [suggestions, setSuggestions] = useState([]);

  /* ---------------- AUTOCOMPLETE (DEBOUNCED) ---------------- */
  useEffect(() => {
    if (searchText.length < 3) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {   
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=5&q=${encodeURIComponent(
            searchText
          )}`
        );
        const data = await res.json();
        setSuggestions(data || []);
      } catch (err) {
        console.error("Autocomplete failed:", err);
      }
    }, 400); // debounce

    return () => clearTimeout(timer);
  }, [searchText]);

  /* ---------------- SELECT SUGGESTION ---------------- */
  const handleSelectSuggestion = (item) => {
    const lat = parseFloat(item.lat);
    const lng = parseFloat(item.lon);
    const newPos = [lat, lng];

    setPosition(newPos);
    setMarker(newPos);
    setSearchText(item.display_name);
    setSuggestions([]);

    setAddress(item.display_name);
    setMarkerPosition([lat, lng, item.display_name]);
  };

  /* ---------------- CURRENT LOCATION ---------------- */
  const handleCurrentLocation = () => {
    if (!navigator.geolocation) return;

    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const newPos = [latitude, longitude];
        setPosition(newPos);
        setMarker(newPos);
        reverseGeocode(latitude, longitude);
        setLoading(false);
      },
      () => setLoading(false)
    );
  };

  /* ---------------- REVERSE GEOCODE ---------------- */
  const reverseGeocode = async (lat, lon) => {
    try {
      setLoadingLocation(true);
      const res = await fetch(
        `http://localhost:5000/api/reverse-geocode?lat=${lat}&lon=${lon}`
      );
      const data = await res.json();

      const address = data?.display_name || "Unknown location";
      setAddress(address);
      setMarkerPosition([lat, lon, address]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingLocation(false);
    }
  };

  /* ---------------- MAP CLICK ---------------- */
  function LocationMarker() {
    const map = useMap();

    useMapEvents({
      click(e) {
        const { lat, lng } = e.latlng;
        setMarker([lat, lng]);
        map.setView([lat, lng], 13);
        reverseGeocode(lat, lng);
      },
    });

    return marker ? <Marker position={marker} /> : null;
  }

  return (
    <div className="cf-map-modal">
      <div className="cf-map-box">
        <h3>Select Location</h3>

        {/* 🔍 SEARCH INPUT */}
        <div className="cf-search-box">
          <input
            type="text"
            placeholder="Search city, area, place"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
          />
          <button type="button">
            <IoSearchSharp />
          </button>

          {/* 🔽 AUTOCOMPLETE DROPDOWN */}
          {suggestions.length > 0 && (
            <ul className="cf-suggestions">
              {suggestions.map((item) => (
                <li
                  key={item.place_id}
                  onClick={() => handleSelectSuggestion(item)}
                >
                  {item.display_name}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="cf-map-buttons">
          <button
            type="button"
            onClick={handleCurrentLocation}
            disabled={loading}
            className="cf-current-btn"
          >
            {loading ? "Fetching..." : "Use Current Location"}
          </button>

          <button
            type="button"
            onClick={() => setMapVisible(false)}
            className="cf-close-map-btn"
          >
            ✕ Close
          </button>
        </div>

        <MapContainer
          center={position}
          zoom={marker ? 13 : 5}
          style={{
            height: "350px",
            width: "100%",
            borderRadius: "8px",
            marginTop: "10px",
          }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="© OpenStreetMap"
          />
          <LocationMarker />
        </MapContainer>
      </div>
    </div>
  );
};

export default MapModal;
