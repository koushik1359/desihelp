import React, { useEffect, useState } from "react";
import "./styles/ProfilePage.css";
import AdsGrid from "../CategoryView/AdsGrid";
import { getUserDataFromCookies } from "../../utils/cookiesData";
import { getUserById } from "../../api/usersApi";
import { getAdsByUser } from "../../api/AdApi";
import ProfileSidebar from "./ProfileSidebar";

const ProfilePage = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [ads, setAds] = useState([]);
  const [filteredAds, setFilteredAds] = useState([]);
  const [filterType, setFilterType] = useState("all");

  const userData = getUserDataFromCookies();

  useEffect(() => {
    const loadData = async () => {
      try {
        const userRes = await getUserById(userData.id);
        const adsRes = await getAdsByUser(userData.id, 1, 200);

        setUser(userRes);
        setAds(adsRes.data);
        setFilteredAds(adsRes.data);
      } catch (err) {
        console.error("Failed loading user profile", err);
      }
      setLoading(false);
    };
    loadData();
  }, []);

  const filterAds = (type) => {
    setFilterType(type);
    if (type === "all") setFilteredAds(ads);
    else setFilteredAds(ads.filter((ad) => ad.status === type));
  };

  if (loading) return <div className="profile-loading">Loading...</div>;
  if (!user) return <div>User Not Found</div>;

  return (
    <div>
      

      {/* ===== RIGHT CONTENT ===== */}
      <div className="profile-content">

        {/* ===== INSIGHTS SECTION ===== */}
        <div className="profile-section">
          <h3>User Profile Insights</h3>

          <div className="insight-item">
            <span>🟧 Ads Posted</span>
            <label>{ads.length}</label>
          </div>

          <div className="insight-item">
            <span>🟢 Approved Ads</span>
            <label>{ads.filter(a => a.status === "approved").length}</label>
          </div>

          <div className="insight-item">
            <span>🟡 Pending Ads</span>
            <label>{ads.filter(a => a.status === "pending").length}</label>
          </div>

          <div className="insight-item">
            <span>🔴 Rejected Ads</span>
            <label>{ads.filter(a => a.status === "rejected").length}</label>
          </div>
        </div>

        {/* ===== FREQUENT CONTACTS SECTION ===== */}
        <div className="profile-section">
          <h3>Frequently Interacted With</h3>
          <div className="contact-list">
            <div className="circle">U1</div>
            <div className="circle">U2</div>
            <div className="circle">U3</div>
            <div className="circle">U4</div>
            <div className="circle">U5</div>
          </div>
        </div>

        {/* ===== GROUPS SECTION ===== */}
        <div className="profile-section">
          <h3>Joined Groups</h3>
          <p className="empty-info">User has not joined any groups yet.</p>
        </div>

        {/* ===== ADS FILTER ===== */}
        

      </div>
    </div>
  );
};

export default ProfilePage;
