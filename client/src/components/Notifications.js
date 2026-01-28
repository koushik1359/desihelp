import React, { useEffect, useRef, useState } from "react";
import "./styles/Notifications.css";
import { useNavigate } from "react-router-dom";
import {
  getNotifications,
  markNotificationAsRead,
} from "../api/notificationApi";

const Notifications = ({ userId, open, onClose }) => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // ✅ Cache notifications to avoid refetch
  const notificationsCache = useRef(null);

  // ✅ Track fetch state (handles React 18 StrictMode)
  const isFetching = useRef(false);

  useEffect(() => {
    if (!open || !userId) return;

    // 🔒 Prevent duplicate calls
    if (isFetching.current) return;

    // 📦 Use cache if available
    if (notificationsCache.current) {
      setNotifications(notificationsCache.current);
      return;
    }

    isFetching.current = true;
    setLoading(true);

    const load = async () => {
      try {
        const res = await getNotifications(userId);

        notificationsCache.current = res; // cache result
        setNotifications(res);
      } catch (err) {
        console.error("Error loading notifications:", err);
      } finally {
        setLoading(false);
        isFetching.current = false;
      }
    };

    load();
  }, [open, userId]);

  // ✅ Handle notification click
  const handleClick = async (notif) => {
    try {
      await markNotificationAsRead(notif.id);

      // Update local state
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === notif.id ? { ...n, is_read: 1 } : n
        )
      );

      // Update cache
      notificationsCache.current = notificationsCache.current?.map((n) =>
        n.id === notif.id ? { ...n, is_read: 1 } : n
      );

      if (notif.redirect_url) {
        navigate(notif.redirect_url);
        onClose();
      }
    } catch (err) {
      console.error("Failed to mark notification as read:", err);
    }
  };

  return (
    <div className={`notify-panel ${open ? "open" : ""}`}>
      <div className="notify-header">
        <h3>Notifications</h3>
        <button className="notify-close-btn" onClick={onClose}>
          ✕
        </button>
      </div>

      <div className="notify-list">
        {loading ? (
          <p className="notify-loading">Loading notifications...</p>
        ) : notifications.length === 0 ? (
          <p className="notify-empty">No notifications yet 😴</p>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              className={`notify-item ${!n.is_read ? "unread" : ""}`}
              onClick={() => handleClick(n)}
            >
              <h4>{n.title}</h4>
              <p>{n.message}</p>
              <small>
                {new Date(n.created_at).toLocaleString()}
              </small>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Notifications;
