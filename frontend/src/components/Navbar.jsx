import React from 'react';
import { NavLink } from 'react-router-dom';

export default function Navbar() {
  const navLinkClass = ({ isActive }) => 
    `px-4 py-2 rounded-lg transition-colors font-medium ${isActive ? 'bg-indigo-100 text-indigo-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`;

  return (
    <nav className="flex items-center justify-between px-8 py-4 bg-white border-b border-slate-200 w-full sticky top-0 z-50">
      <div className="font-bold text-2xl tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
        SmartHub
      </div>
      <div className="flex gap-2">
        <NavLink to="/" className={navLinkClass}>Dashboard</NavLink>
        <NavLink to="/chat" className={navLinkClass}>AI Assistant</NavLink>
        <NavLink to="/booking" className={navLinkClass}>Services</NavLink>
        <NavLink to="/map" className={navLinkClass}>City Map</NavLink>
      </div>
    </nav>
  );
}
