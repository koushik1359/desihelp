import React, {useEffect, useState} from 'react';
import { Routes, Route  } from 'react-router-dom';  
import ProfileSidebar from './ProfileSidebar'; 
import ProfilePage from './ProfilePage';
import { getUserDataFromCookies } from '../../utils/cookiesData';
import { getUserById } from '../../api/usersApi';
import { getAdsByUser } from '../../api/AdApi';
import UserDetails from './UserDetails';
import MyAds from './MyAds';
import ProfileSettings from './ProfileSettings';

const Profile = () => {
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
        <div className="profile-wrapper">
      <ProfileSidebar user={user} />
      {/* <Header /> */}
      <div className="profile-content">
        <Routes>
          <Route path="/" element={<UserDetails user={user} />} />
            <Route path="/myads" element={<MyAds filterAds={filterAds} filterType={filterType} filteredAds={filteredAds} />} />
            <Route path="/settings" element={<ProfileSettings />} />
        </Routes>
      </div>
    </div>
    );
}

export default Profile;