import React, { useState } from "react";
import "./styles/PendingAds.css";
import { baseUrlImg } from "../../Config/env";
import { sendMessageApi } from "../../api/messageApi";
import { updateAdStatus } from "../../api/AdApi";

const PendingAds = ({ ads, user }) => {
  const [selectedAd, setSelectedAd] = useState(null);
  const [status, setStatus] = useState("");
  const [reason, setReason] = useState("");

  const reasonSuggestions = {
    active: "We have successfully approved your ad. It is now published.",
    pending: "Your ad is under review. Some required documents are still pending. Please upload the missing documents or provide the necessary updates mentioned below.",
    deleted:
      "Your ad has been rejected due to policy violations. Please review and resubmit.",
    expired: "Your ad has expired. Please renew it to make it visible again.",
  };

  const openStatusPopup = (ad) => {
    setSelectedAd(ad);
    setStatus(ad.status);
    setReason("");
  };

  const sendStatus = async (receiverId, adId, reason) => {
    const msg = {
      senderId: user.id,
      receiverId: receiverId,
      adId: adId,
      messageText: reason,
    };

    try {
      await sendMessageApi(msg);
      await updateAdStatus(adId, status);
      closePopup();
    } catch (err) {
      console.error("Error sending message:", err);
    }
  };

  const closePopup = () => {
    setSelectedAd(null);
  };

  return (
    <div className="dc-pending-wrapper">
      <table className="dc-pending-table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Category</th>
            <th>Created By</th>
            <th>Status</th>
            <th style={{ textAlign: "right" }}>Actions</th>
          </tr>
        </thead>

        <tbody>
          {ads.map((ad) => (
            <tr key={ad.id} className="dc-pending-row">
              <td>
                {ad.images && (
                  <img
                    className="dc-ad-image"
                    src={`${baseUrlImg}${ad.images[0]}`}
                    alt="DC-Ad"
                  />
                )}{" "}
                {ad.title}
              </td>

              <td>{ad.category_name}</td>
              <td>{ad.user_name}</td>

              <td>
                <span
                  className={`dc-pending-status ${
                    ad.status === "Published"
                      ? "dc-status-published"
                      : ad.status === "Paused"
                      ? "dc-status-paused"
                      : "dc-status-pending"
                  }`}
                  onClick={() => openStatusPopup(ad)}
                >
                  {ad.status}
                </span>
              </td>

              <td className="dc-pending-actions">
                <button
                  className="dc-pending-btn-view"
                  onClick={() => window.open(`/ads/${ad.id}`)}
                >
                  View
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Popup Modal */}
      {selectedAd && (
        <div className="dc-status-popup-overlay" onClick={closePopup}>
          <div className="dc-status-popup" onClick={(e) => e.stopPropagation()}>
            <h3>Update Status – {selectedAd.title}</h3>

            <label>Status</label>
            <select
              className="dc-status-select"
              value={status}
              onChange={(e) => {
                const value = e.target.value;
                setStatus(value);
                setReason(reasonSuggestions[value] || ""); // Auto suggestion
              }}
            >
              <option value="active">Approve</option>
              <option value="pending">Pending</option>
              <option value="deleted">Reject</option>
              <option value="expired">Expire</option>
            </select>

            <label>Reason / Notes</label>
            <textarea
              className="dc-status-input"
              placeholder="Enter reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)} // still editable
            ></textarea>

            <div className="dc-popup-btns">
              <button className="dc-btn-cancel" onClick={closePopup}>
                Cancel
              </button>
              <button
                className="dc-btn-save"
                onClick={() =>
                  sendStatus(selectedAd.user_id, selectedAd.id, reason)
                }
              >
                Send Status
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PendingAds;
