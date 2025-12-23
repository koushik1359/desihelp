import React from "react";
import { Link, useLocation } from "react-router-dom";
import "./styles/Sidebar.css";

export default function Sidebar({ setPage, current }) {
  const location = useLocation();
  
  return (
    <div className="dc-sidebar">
      <h2 className="dc-sidebar-title">Admin</h2>

      <Link
        to="/dashboard"
        style={{ textDecoration: "none", color: "inherit" }}
      >
        <div
          className={`dc-menu-item ${location.pathname === "/dashboard" ? "active" : ""}`}
        >
          Dashboard
        </div>
      </Link>

      <Link
        to="/dashboard/users"
        style={{ textDecoration: "none", color: "inherit" }}
      >
        <div className={`dc-menu-item ${location.pathname === "/dashboard/users" ? "active" : ""}`}>
          Users
        </div>
      </Link>

      <Link
        to="/dashboard/pending-ads"
        style={{ textDecoration: "none", color: "inherit" }}
      >
        <div className={`dc-menu-item ${location.pathname === "/dashboard/pending-ads" ? "active" : ""}`}>
          Pending Ads
        </div>
      </Link>

      <Link
        to="/dashboard/ads"
        style={{ textDecoration: "none", color: "inherit" }}
      >
        <div className={`dc-menu-item ${location.pathname === "/dashboard/ads" ? "active" : ""}`}>
          Ads
        </div>
      </Link>

      <Link
        to="/dashboard/reports"
        style={{ textDecoration: "none", color: "inherit" }}
      >
        <div
          className={`dc-menu-item ${location.pathname === "/dashboard/reports" ? "active" : ""}`}
        >
          Reports
        </div>
      </Link>
    </div>
  );
}
  