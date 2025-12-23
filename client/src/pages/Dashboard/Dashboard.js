import { Routes, Route } from "react-router-dom";
import Sidebar from "./Sidebar";
import Users from "./Users";
import { getUsers } from "../../api/usersApi";
import Ads from "./Ads";
import { useEffect, useState } from "react";
import { getAllAds, getPendingAds } from "../../api/AdApi";
import DashboardCards from "./DashboardCards";
import Reports from "./Reports";
import PendingAds from "./PendingAds";
import { getUserDataFromCookies } from "../../utils/cookiesData";
// import "./Dashboard.css";

const Dashboard = () => {
  const [users, setUsers] = useState([]);
  const [ads, setAds] = useState([]);
  const [pendingAds, setPendingAds] = useState([]);

  const adminUser = getUserDataFromCookies();
  

  useEffect(() => {
    const fetchData = async () => {
      try {
        const usersData = await getUsers();
        const pendingAdsData = await getPendingAds();
        const adsData = await getAllAds();

        setPendingAds(pendingAdsData.data);
        setUsers(usersData);
        setAds(adsData.data);  
      } catch (error) {
        console.error("Failed to fetch users:", error);
      }
    };
    fetchData();
  }, []);



  return (
    <div className="tfm-dashboard">
      <Sidebar />
      {/* <Header /> */}
      <div style={{ marginLeft: "270px", marginTop: "60px", padding: "20px" }}>
        <Routes>
          <Route path="/" element={<DashboardCards />} />
          <Route path="/users" element={<Users users={users} />} />
          <Route path="/ads" element={<Ads ads={ads} />} />
          <Route path="/pending-ads" element={<PendingAds ads={pendingAds} user={adminUser} />} />
          <Route path="/reports" element={<Reports />} />
        </Routes>
      </div>
    </div>
  );
};

export default Dashboard;