import React from "react";
import "./styles/UserDetails.css";

const UserDetails = ({ user }) => {
  if (!user) return <div className="ud-loading">Loading details...</div>;

  return (
    <div className="ud-container">
      <h2 className="ud-title">Profile Details</h2>

      <div className="ud-grid">
        <div className="ud-item">
          <label>Full Name</label>
          <p>{user.fullName || "Not Provided"}</p>
        </div>

        <div className="ud-item">
          <label>Email</label>
          <p>{user.email || "Not Provided"}</p>
        </div>

        <div className="ud-item">
          <label>Mobile Number</label>
          <p>{user.mobile || "Not Provided"}</p>
        </div>

        <div className="ud-item">
          <label>Location</label>
          <p>{user.location || "Not Provided"}</p>
        </div>

        <div className="ud-item">
          <label>Account Status</label>
          <p className="ud-status">{user.status || "Active"}</p>
        </div>

        <div className="ud-item">
          <label>Total Ads Posted</label>
          <p>{user.adsCount || 0}</p>
        </div>

        <div className="ud-item">
          <label>Member Since</label>
          <p>{user.createdAt ? user.createdAt.slice(0,10) : "—"}</p>
        </div>

        <div className="ud-item full">
          <label>About Me</label>
          <p>{user.bio || "No bio added."}</p>
        </div>
      </div>
    </div>
  );
};

export default UserDetails;
