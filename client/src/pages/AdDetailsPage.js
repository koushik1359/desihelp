import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getAdDetailsById } from "../api/AdApi";
import "./styles/AdDetailsPage.css";
import FormView from "../forms/FormView";

const AdDetailsPage = () => {
  const { adId } = useParams(); 
  const [ad, setAd] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentImage, setCurrentImage] = useState(0);
  const [openForm, setOpenForm] = useState(false);
  const [messageDetails, setMessageDetails] = useState({adId: adId, });
 

  useEffect(() => {
    const fetchAdDetails = async () => {
      try {
        setLoading(true);
        const res = await getAdDetailsById(adId)
        setMessageDetails({...messageDetails, receiverId: res?.data?.user_id})
        if (res?.data) {
          setAd(res.data);
        } else {
          setError("Ad not found");
        }
      } catch (err) {
        console.error("Error fetching ad details:", err);
        setError("Failed to load ad details");
      } finally {
        setLoading(false);
      }
    };
    fetchAdDetails();
  }, [adId]);

  if (loading) return <div className="loading">Loading ad details...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!ad) return null;


  // ✅ Parse location and fields safely
  let locationData = {};
  let extraFields = {};

  try {
    locationData = JSON.parse(ad.location || "{}");
  } catch {
    locationData = {};
  }

  try {
    extraFields = ad.fields ? JSON.parse(JSON.parse(ad.fields)) : {};
  } catch {
    extraFields = {};
  }

  // Convert key to label
const formatLabel = (key) =>
  key
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

// Detect location object
const isLocationObject = (val) =>
  typeof val === "object" && val?.lat && val?.lng;

// Google Maps links
const mapLink = (lat, lng) =>
  `https://www.google.com/maps?q=${lat},${lng}`;

const directionsLink = (from, to) =>
  `https://www.google.com/maps/dir/?api=1&origin=${from.lat},${from.lng}&destination=${to.lat},${to.lng}`;



  const handleMapClick = () => {
    const { lat, lng } = locationData;
    if (lat && lng) {
      window.open(`https://www.google.com/maps?q=${lat},${lng}`, "_blank");
    }
  };

  const getDistanceInKm = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;

  return (2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1);
};


  const handleCall = () => {
    if (ad.contact_phone) window.location.href = `tel:${ad.contact_phone}`;
  };

  return (
    <div className="ad-details-container">
      {/* LEFT: Image Section */}
      <div className="ad-left">
        <div className="image-carousel">
          {ad.images && ad.images.length > 0 ? (
            <>
              <img
                src={ad.images[currentImage]}
                alt={ad.title}
                className="main-image"
              />
              <button
                className="nav-btn left"
                onClick={() =>
                  setCurrentImage(
                    (prev) => (prev - 1 + ad.images.length) % ad.images.length
                  )
                }
              >
                ‹
              </button>
              <button
                className="nav-btn right"
                onClick={() =>
                  setCurrentImage((prev) => (prev + 1) % ad.images.length)
                }
              >
                ›
              </button>
            </>
          ) : (
            <div className="no-image">No Image Available</div>
          )}
        </div>

        {/* Thumbnails */}
        {ad.images && ad.images.length > 1 && (
          <div className="thumb-container">
            {ad.images.map((img, i) => (
              <img
                key={i}
                src={img}
                alt="thumb"
                className={`thumb ${i === currentImage ? "active" : ""}`}
                onClick={() => setCurrentImage(i)}
              />
            ))}
          </div>
        )}
      </div>

      {/* RIGHT: Details Section */}
      <div className="ad-right">
        <h2 className="ad-title">{ad.title}</h2>
        <p className="ad-category">🏠 {ad.category_name}</p>
        <p className="ad-posted-by">👤 Posted by {ad.user_name}</p>

        <div className="ad-price">${ad.price}</div>

        <p className="ad-description">{ad.description}</p>

        {/* Property Details */}
        {extraFields && Object.keys(extraFields).length > 0 && (
  <div className="property-details">
    <h4>Details</h4>
    <ul>
      {Object.entries(extraFields).map(([key, value]) => {
        if (!value) return null;

        // 📍 Location field
        if (isLocationObject(value)) {
          return (
            <li key={key}>
              <b>{formatLabel(key)}:</b>
              <button
                className="map-btn"
                onClick={() =>
                  window.open(mapLink(value.lat, value.lng), "_blank")
                }
              >
                View on Map
              </button>
            </li>
          );
        }

        // 🔢 Normal field
        return (
          <li key={key}>
            <b>{formatLabel(key)}:</b> {String(value)}
          </li>
        );
      })}
    </ul>

    {/* 🧭 FROM → TO directions */}
    {isLocationObject(extraFields.from_location) &&
      isLocationObject(extraFields.to_location) && (
        <div className="route-section">
          <p>
            <b>Distance:</b>{" "}
            {getDistanceInKm(
              extraFields.from_location.lat,
              extraFields.from_location.lng,
              extraFields.to_location.lat,
              extraFields.to_location.lng
            )}{" "}
            km
          </p>

          <button
            className="map-btn"
            onClick={() =>
              window.open(
                directionsLink(
                  extraFields.from_location,
                  extraFields.to_location
                ),
                "_blank"
              )
            }
          >
            View Directions
          </button>
        </div>
      )}
  </div>
)}



        {/* Location */}
        {locationData.address && (
          <div className="ad-location">
            📍 <b>Address:</b> {locationData.address}
          </div>
        )}

        {/* Action Buttons */}
        <div className="action-buttons">
          {ad.contact_phone && (
            <button className="btn call" onClick={handleCall}>
              📞 Call
            </button>
          )}
          {ad.contact_email && (
            <button className="btn message" onClick={() => setOpenForm("chat")}>
              💬 Message
            </button>
          )}
          {locationData.lat && (
            <button className="btn map" onClick={handleMapClick}>
              🗺 View Map
            </button>
          )}
          <button className="btn book">🛏 Book / Use This Room</button>
        </div>

        {/* Contact Info */}
        <div className="contact-box">
          <h4>Contact Info</h4>
          <p>Email: {ad.contact_email}</p>
          <p>Phone: {ad.contact_phone}</p>
        </div>
      </div>
      <FormView setOpenForm={setOpenForm} openForm={openForm} messageDetails={messageDetails} />
    </div>
  );
};

export default AdDetailsPage;
