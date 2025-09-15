import React, { useState } from 'react';
import { FaBars } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom'; // ✅ useNavigate, not Navigate

const Landing_Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLinkClick = () => {
    setMenuOpen(false);
  };

  return (
    <div className="w-full flex items-center justify-between shadow py-4 px-6 md:px-16">
      <h1 className="text-3xl font-roboto font-bold text-violet-800">FinFolio</h1>

      <ul className="hidden md:flex gap-10 font-medium text-gray-500 font-inter">
        <li className="px-4 py-2 hover:text-violet-800"><Link to="/">About</Link></li>
        <li className="px-4 py-2 hover:text-violet-800"><Link to="/login">Login</Link></li>
        <li className="px-4 py-2 hover:text-violet-800"><Link to="/">Products</Link></li>
        <li className="px-4 py-2 hover:text-violet-800"><Link to="/">Support</Link></li>
      </ul>

      <div className="relative md:hidden">
        <FaBars className="text-xl text-gray-700 cursor-pointer" onClick={() => setMenuOpen(!menuOpen)} />
        {menuOpen && (
          <ul className="absolute right-0 mt-2 bg-white shadow-lg rounded py-2 w-40 z-10 font-inter text-sm">
            <li className="px-4 py-2 hover:bg-gray-100"><Link to="/" onClick={handleLinkClick}>About</Link></li>
            <li className="px-4 py-2 hover:bg-gray-100"><Link to="/login" onClick={handleLinkClick}>Login</Link></li>
            <li className="px-4 py-2 hover:bg-gray-100"><Link to="/" onClick={handleLinkClick}>Products</Link></li>
            <li className="px-4 py-2 hover:bg-gray-100"><Link to="/" onClick={handleLinkClick}>Support</Link></li>
          </ul>
        )}
      </div>
    </div>
  );
};

export default Landing_Navbar;
