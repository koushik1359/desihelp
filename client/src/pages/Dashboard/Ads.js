import React from "react";
import AdsCard from "../CategoryView/AdsCard";
import "./styles/Ads.css";

export default function Ads({ ads }) {
  return (
    <div style={{ padding: "30px" }}>
      <div className="ads-filters-header">
        <select className="ads-filter-select">
          <option value="">--Select category--</option>
          <option value="vehicles">Room</option>
          <option value="real-estate">Carpool</option>
          <option value="electronics">Electronics</option>
          <option value="furniture">Furniture</option>
        </select>
        <input placeholder="Enter Name" className="ads-filter-input" />
      </div>
      <div className="ads-grid">
        {ads.map((ad) => (
          <AdsCard key={ad.id} ad={ad} />
        ))}
      </div>
    </div>
  );
}
