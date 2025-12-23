import { Link, useLocation } from "react-router-dom";
import "./styles/ProfileSidebar.css";


const ProfileSidebar = ({user}) => {
    const location = useLocation();
    console.log(location.pathname);
    
    
    return (
      <div className="profile-sidebar">
        <div className="sidebar-avatar-box">
          {user.profile_image ? (
            <img src={user.profile_image} className="sidebar-avatar" alt="user" />
          ) : (
            <div className="sidebar-avatar-placeholder">
              {user.fullName.charAt(0)}
            </div>
          )}
        </div>

        <h2 className="sidebar-user-name">{user.fullName}</h2>
        <p className="sidebar-user-email">{user.email}</p>

        <div className="sidebar-menu">
          <Link to="/profile" className={`sidebar-menu-link-button ${location.pathname === "/profile" && "active"}`}>Profile</Link>
          <Link to="/profile/myads" className={`sidebar-menu-link-button ${location.pathname  === "/profile/myads" && "active"}`}>My Ads</Link>
          <Link to="/profile/saved-ads" className={`sidebar-menu-link-button ${location.pathname  === "/profile/saved-ads" && "active"}`}>Saved Ads</Link>
          <Link to="/profile/settings" className={`sidebar-menu-link-button ${location.pathname  === "/profile/settings" && "active"}`}>Settings</Link>
        </div>
      </div>
    );
    };

export default ProfileSidebar;

