import './App.css';
import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from './pages/HomePage';
import Header from './components/Header';
import Footer from './components/Footer';
import CarAdsPage from './components/pages/caradspage';
import CategoryViewPage from './pages/CategoryView/CategoryViewPage';
import AdDetailsPage from './pages/AdDetailsPage';
import Secure from "./components/Secure"; // ✅ import Secure component
import NoAccessPage from './pages/NoAccessPage';
import ChatPage from './pages/ChatPage';
import MainDashboard from './pages/Dashboard';
import Dashboard from './pages/Dashboard/Dashboard';
import ProfilePage from './pages/Profile/ProfilePage';
import Profile from './pages/Profile';

function App() {
  return (
    <BrowserRouter>
      <Header />

      <Routes>
        {/* ✅ Public Routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/category/:categoryId" element={<CategoryViewPage />} />
        <Route path="/searches" element={<CategoryViewPage />} />
        <Route path="/adds" element={<CarAdsPage />} />
        <Route path="/profile/*" element={<Profile />} />

        {/* ✅ Protected Route - Only logged-in users can access */}
        <Route element={<Secure />}>
          <Route path="/ads/:adId" element={<AdDetailsPage />} />
          <Route path="/chat/:receiverId" element={<ChatPage />} />
        <Route path="/dashboard/*" element={<Dashboard />} />
        </Route>
        <Route path="*" element={<NoAccessPage />} />

      </Routes>
      {/* <Footer /> */}
    </BrowserRouter>
  );
}

export default App;
