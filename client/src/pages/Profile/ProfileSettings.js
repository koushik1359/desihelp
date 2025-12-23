import React, { useState } from "react";
import "./styles/ProfileSettings.css";

const ProfileSettings = ({ user, onUpdate }) => {
  const [form, setForm] = useState({
    email: user?.email || "",
    oldPassword: "",
    newPassword: "",
    hideMobile: false,
    showStatus: true,
    pushNotif: true,
    emailNotif: true,
    adUpdates: true,
    language: "English",
    darkMode: false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const saveSettings = () => {
    console.log("Saving settings:", form);
    if (onUpdate) onUpdate(form); 
    alert("Settings saved successfully!");
  };

  const deleteAccount = () => {
    if (window.confirm("Are you sure you want to delete your account permanently?")) {
      alert("Account deleted.");
    }
  };

  return (
    <div className="settings-container">

      <h2 className="settings-title">Profile Settings</h2>

      {/* ACCOUNT SETTINGS */}
      <div className="settings-box">
        <h3>Account Settings</h3>

        <label>Email Address</label>
        <input
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
        />

        <label>Old Password</label>
        <input
          type="password"
          name="oldPassword"
          value={form.oldPassword}
          onChange={handleChange}
        />

        <label>New Password</label>
        <input
          type="password"
          name="newPassword"
          value={form.newPassword}
          onChange={handleChange}
        />
      </div>


      {/* NOTIFICATION SETTINGS */}
      <div className="settings-box">
        <h3>Notification Settings</h3>

        <div className="toggle-row">
          <span>Push Notifications</span>
          <input
            type="checkbox"
            name="pushNotif"
            checked={form.pushNotif}
            onChange={handleChange}
          />
        </div>

        <div className="toggle-row">
          <span>Email Notifications</span>
          <input
            type="checkbox"
            name="emailNotif"
            checked={form.emailNotif}
            onChange={handleChange}
          />
        </div>

        <div className="toggle-row">
          <span>Ad Approval Updates</span>
          <input
            type="checkbox"
            name="adUpdates"
            checked={form.adUpdates}
            onChange={handleChange}
          />
        </div>
      </div>


      {/* PRIVACY SETTINGS */}
      <div className="settings-box">
        <h3>Privacy Settings</h3>

        <div className="toggle-row">
          <span>Hide Mobile Number</span>
          <input
            type="checkbox"
            name="hideMobile"
            checked={form.hideMobile}
            onChange={handleChange}
          />
        </div>

        <div className="toggle-row">
          <span>Show Online Status</span>
          <input
            type="checkbox"
            name="showStatus"
            checked={form.showStatus}
            onChange={handleChange}
          />
        </div>

        <label>Blocked Users</label>
        <p className="blocked-info">No blocked users.</p>
      </div>


      {/* APP PREFERENCES */}
      <div className="settings-box">
        <h3>App Preferences</h3>

        <div className="toggle-row">
          <span>Dark Mode</span>
          <input
            type="checkbox"
            name="darkMode"
            checked={form.darkMode}
            onChange={handleChange}
          />
        </div>

        <label>Language</label>
        <select name="language" value={form.language} onChange={handleChange}>
          <option>English</option>
          <option>Hindi</option>
          <option>Telugu</option>
          <option>Tamil</option>
          <option>Kannada</option>
        </select>
      </div>


      {/* DELETE ACCOUNT */}
      <div className="settings-box danger-zone">
        <h3>Delete Account</h3>
        <p>This action is permanent and cannot be undone.</p>
        <button className="delete-btn" onClick={deleteAccount}>
          Delete My Account
        </button>
      </div>

      <button className="save-btn" onClick={saveSettings}>
        Save All Settings
      </button>
    </div>
  );
};

export default ProfileSettings;
