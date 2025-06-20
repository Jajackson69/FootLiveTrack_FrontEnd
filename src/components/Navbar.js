import React, { useState, useContext, useRef, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FaUser, FaSignOutAlt, FaBars, FaTimes, FaCog, FaTachometerAlt, FaFootballBall, FaWallet } from 'react-icons/fa';
import {FaFootball} from "react-icons/fa6";

export default function Navbar() {
    const { user, logout, isAuthenticated } = useContext(AuthContext);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const menuRef = useRef(null);
    const [windowWidth, setWindowWidth] = useState(window.innerWidth);
    
    // Close menu when clicking outside and handle window resize
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsMenuOpen(false);
            }
        };
        
        const handleResize = () => {
            setWindowWidth(window.innerWidth);
            // Close menu on resize to prevent positioning issues
            setIsMenuOpen(false);
        };
        
        document.addEventListener('mousedown', handleClickOutside);
        window.addEventListener('resize', handleResize);
        
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            window.removeEventListener('resize', handleResize);
        };
    }, []);
    
    const isActive = (path) => {
        return location.pathname === path;
    };
    
    const isAdmin = user && user.role && user.role.toLowerCase() === 'admin';
    const navLinks = isAdmin
        ? [
            { name: 'Dashboard', path: '/admin', icon: <FaTachometerAlt className="mr-2" /> },
            { name: 'Manage Matches', path: '/admin/matches', icon: <FaFootball className="mr-2" /> },
            { name: 'All Bets', path: '/admin/bets', icon: <FaWallet className="mr-2" /> }
        ]
        : [
            { name: 'Dashboard', path: '/dashboard', icon: <FaTachometerAlt className="mr-2" /> },
            { name: 'Matches', path: '/matches', icon: <FaFootball className="mr-2" /> },
            { name: 'Account', path: '/account', icon: <FaUser className="mr-2" /> },
            { name: 'Bets', path: '/bets', icon: <FaWallet className="mr-2" /> }
        ];
    
    return (
        <nav className="bg-purple-800 text-white shadow-md">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Left side - Logo */}
                    <div className="flex-shrink-0">
                        <Link to={isAuthenticated ? (isAdmin ? '/admin' : '/home') : '/landing'} className="flex items-center">
                            <span className="font-bold text-xl bg-purple-600 px-4 py-1 rounded-lg">FootLiveTrack</span>
                        </Link>
                    </div>
                    
                    {/* Center area - can be used for search or other elements */}
                    <div className="flex-grow"></div>
                    
                    {/* Right side elements */}
                    <div className="flex items-center">
                        {/* Not authenticated - show login/register */}
                        {!isAuthenticated && (
                            <div className="flex items-center space-x-4">
                                <Link 
                                    to="/login"
                                    className="px-4 py-2 rounded-md text-sm font-medium text-white hover:bg-purple-700 transition-colors"
                                >
                                    Login
                                </Link>
                                <Link 
                                    to="/registration"
                                    className="px-4 py-2 rounded-md text-sm font-medium bg-white text-purple-800 hover:bg-gray-100 transition-colors"
                                >
                                    Register
                                </Link>
                            </div>
                        )}
                        
                        {/* Authenticated user elements */}
                        {isAuthenticated && (
                            <div className="flex items-center" ref={menuRef}>
                                {/* Username display if available */}
                                {user && user.username && (
                                    <span className="hidden md:block text-sm font-medium mr-4">
                                        {user.username}
                                    </span>
                                )}
                                
                                {/* Logout button */}
                                <button 
                                    onClick={logout}
                                    className="p-2 rounded-full bg-white text-purple-800 hover:bg-gray-200 transition-colors mr-4"
                                    aria-label="Logout"
                                    title="Logout"
                                >
                                    <FaSignOutAlt />
                                </button>
                                
                                {/* Menu button with hamburger icon - positioned at the far right */}
                                <div className="relative">
                                    <button 
                                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                                        className="p-2 rounded-full bg-white text-purple-800 hover:bg-gray-200 transition-colors"
                                        aria-label="Menu"
                                        title="Menu"
                                    >
                                        <FaBars size={18} />
                                    </button>
                                    
                                    {/* Dropdown menu - improved styling */}
                                    {isMenuOpen && (
                                        <div className="absolute right-0 top-full mt-2 w-64 rounded-lg shadow-xl bg-white ring-1 ring-purple-200 z-50 overflow-hidden">
                                            <div className="py-2" role="menu" aria-orientation="vertical">
                                                <div className="px-4 py-3 bg-purple-100 text-purple-800 font-medium text-sm border-b border-purple-200">
                                                    Menu
                                                </div>
                                                
                                                {navLinks.map(link => (
                                                    <Link 
                                                        key={link.path}
                                                        to={link.path}
                                                        className={`flex items-center px-4 py-3 text-sm border-b border-gray-100 last:border-b-0 ${isActive(link.path) 
                                                            ? 'bg-purple-50 text-purple-800 font-medium' 
                                                            : 'text-gray-700 hover:bg-purple-50 hover:text-purple-800'}`}
                                                        onClick={() => setIsMenuOpen(false)}
                                                    >
                                                        <span className="inline-flex items-center justify-center w-8 h-8 mr-3 rounded-full bg-purple-100 text-purple-600">
                                                            {link.icon}
                                                        </span>
                                                        <span>{link.name}</span>
                                                    </Link>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}
