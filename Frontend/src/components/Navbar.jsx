import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {FaBars,FaHome,FaBookOpen,FaRegBell,FaUserCircle,FaChartLine} from 'react-icons/fa';
import { FaLightbulb } from "react-icons/fa6";

import { AuthData } from '../contexts/AuthHandler'; // Make sure this path is correct
import serverApi from './utils/ApiHandler';


const Navbar = () => {
  const { setUser } = AuthData();
  
  const handleLogout = async () => {
    try {
      await serverApi.post("/auth/logout")
  
      localStorage.removeItem("accessToken");
      localStorage.removeItem("user");
  
      setUser({ userData: {}, isAuthenticated: false, loading: false });
  
      navigate("/login");
    } catch (err) {
      console.error("Logout failed", err);
      alert("Logout failed.");
    }
  };
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLinkClick = () => {
    setMenuOpen(false);
  };

  return (
    <div className="w-full shadow py-2 px-6 md:px-16 font-inter relative bg-white z-30 pb-3 pt-3">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <h1
          className="text-3xl font-roboto font-bold text-violet-800 cursor-pointer"
          onClick={() => navigate('/')}
        >
          FinFolio
        </h1>

        {/* Desktop Links */}
        <ul className="hidden md:flex gap-10 font-medium text-gray-600 items-center">
          <li className="flex items-center gap-1 px-4 py-2 hover:text-violet-800">
            <FaHome /> <Link to="/dashboard">Dashboard</Link>
          </li>
          <li className="flex items-center gap-1 px-4 py-2 hover:text-violet-800">
            <FaBookOpen /> <Link to="/portfolio">Portfolio</Link>
          </li>
          <li className="flex items-center gap-1 px-4 py-2 hover:text-violet-800 ">
            <FaChartLine /> <Link to="/market">Market</Link>
          </li>
          <li className="flex items-center gap-1 px-4 py-2 hover:text-violet-800">
            < FaLightbulb /> <Link to="/analysis">Analysis</Link>
          </li>
          <li className="flex items-center gap-1 px-4 py-2 text-red-600 hover:text-red-800 cursor-pointer" onClick={handleLogout}>
  Logout
</li>

        </ul>

        {/* Notification Icon */}
        <div className='flex gap-x-7 px-5'>
          <div className="hidden md:block">
            <FaRegBell className="text-2xl text-gray-600 hover:text-violet-800 cursor-pointer" />
          </div>
          <div className="hidden md:block">
            <FaUserCircle className="text-2xl text-gray-600 hover:text-violet-800 cursor-pointer" />
          </div>
        </div>

        {/* Hamburger for Mobile */}
        <div className="md:hidden flex items-center gap-4">
          <FaRegBell className="text-xl text-gray-600" />
          <FaBars
            className="text-xl text-gray-700 cursor-pointer"
            onClick={() => setMenuOpen(!menuOpen)}
          />
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <ul className="md:hidden absolute right-6 mt-2 bg-white border shadow-md rounded w-44 text-sm z-20">
          <li className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 border-b">
            <FaHome /> <Link to="/dashboard" onClick={handleLinkClick}>Dashboard</Link>
          </li>
          <li className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 border-b">
            <FaBookOpen /> <Link to="/portfolio" onClick={handleLinkClick}>Portfolio</Link>
          </li>
          <li className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 border-b">
            <FaChartLine /> <Link to="/market" onClick={handleLinkClick}>Market</Link>
          </li>
          <li className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100">
            < FaLightbulb /> <Link to="/analysis" onClick={handleLinkClick}>Analysis</Link>
          </li>
        </ul>
      )}

      {/* Stocks Line */}
    </div>
  );
};

export default Navbar;
