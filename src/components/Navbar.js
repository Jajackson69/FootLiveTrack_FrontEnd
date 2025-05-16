import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FaUser, FaSignOutAlt, FaBars, FaTimes } from 'react-icons/fa';

export default function Navbar() {
    const { user, logout, isAuthenticated } = useContext(AuthContext);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    
    const isActive = (path) => {
        return location.pathname === path;
    };
    
    const navLinks = [
        { name: 'Dashboard', path: '/dashboard' },
        { name: 'Matches', path: '/matches' },
        { name: 'Account', path: '/account' }
    ];
    
    return (
        <nav className="bg-purple-800 text-white shadow-md">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center">
                        <Link to={isAuthenticated ? '/home' : '/landing'} className="flex-shrink-0 flex items-center">
                            <span className="font-bold text-xl bg-purple-600 px-4 py-1 rounded-lg">FootLiveTrack</span>
                        </Link>
                    </div>
                    
                    {/* Only show navigation in the menu on mobile, not in the header */}
                    {isAuthenticated && (
                        <div className="flex items-center space-x-4">
                            <button 
                                onClick={() => navigate('/account')}
                                className="p-2 rounded-full bg-white text-purple-800 hover:bg-gray-200 transition-colors"
                                aria-label="Account"
                            >
                                <FaUser />
                            </button>
                            
                            <button 
                                onClick={logout}
                                className="p-2 rounded-full bg-white text-purple-800 hover:bg-gray-200 transition-colors"
                                aria-label="Logout"
                            >
                                <FaSignOutAlt />
                            </button>
                        </div>
                    )}
                    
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
                    
                    {/* Mobile menu button - only show when authenticated */}
                    {isAuthenticated && (
                        <div className="flex items-center md:hidden ml-4">
                            <button 
                                onClick={() => setIsMenuOpen(!isMenuOpen)}
                                className="inline-flex items-center justify-center p-2 rounded-md text-white hover:bg-purple-700 focus:outline-none"
                                aria-label="Open main menu"
                            >
                                {isMenuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
                            </button>
                        </div>
                    )}
                </div>
            </div>
            
            {/* Mobile menu - only show when authenticated */}
            {isAuthenticated && isMenuOpen && (
                <div className="bg-gray-800 border border-gray-700 absolute right-4 mt-2 w-48 rounded-md shadow-lg py-1 z-10">
                    {navLinks.map(link => (
                        <Link 
                            key={link.path}
                            to={link.path}
                            className={`block px-4 py-2 text-sm ${isActive(link.path) ? 'bg-gray-700 text-white' : 'text-gray-200 hover:bg-gray-700'}`}
                            onClick={() => setIsMenuOpen(false)}
                        >
                            {link.name}
                        </Link>
                    ))}
                </div>
            )}
        </nav>
    );
}
