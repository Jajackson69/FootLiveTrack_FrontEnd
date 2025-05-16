import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { loginUser } from '../services/api';
import { AuthContext } from '../context/AuthContext';

export default function LandingPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        
        if (!email || !password) {
            setError('Please enter both email and password');
            return;
        }
        
        try {
            setIsLoading(true);
            const data = await loginUser(email, password);
            if (data && data.token) {
                login(data.token);
                navigate('/dashboard');
            } else {
                setError('Invalid login response. Please try again.');
            }
        } catch (error) {
            console.error('Login failed', error);
            setError(error.response?.data?.message || 'Login failed. Please check your credentials and try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-indigo-900 text-white">
            {/* Main Content */}
            <div className="flex-1 flex flex-col items-center p-4">
                {/* Header Pill */}
                <div className="bg-indigo-700 text-white px-6 py-2 rounded-full text-xl font-bold mb-8 mt-4 shadow-lg">
                    FootLiveTrack
                </div>

                {/* Login Card */}
                <div className="bg-indigo-950 rounded-lg shadow-xl w-full max-w-md p-6 mb-8">
                    <h2 className="text-xl font-semibold text-center mb-6">Connection</h2>
                    
                    {error && (
                        <div className="bg-red-500 bg-opacity-20 border border-red-500 text-red-100 px-4 py-2 rounded mb-4 text-sm">
                            {error}
                        </div>
                    )}
                    
                    <form onSubmit={handleLogin}>
                        <div className="mb-4">
                            <input
                                type="text"
                                placeholder="Email or Username"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full bg-gray-300 text-gray-800 px-4 py-2 rounded focus:outline-none"
                            />
                        </div>
                        
                        <div className="mb-6 relative">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-gray-300 text-gray-800 px-4 py-2 rounded focus:outline-none"
                            />
                            <button 
                                type="button"
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-600"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
                            </button>
                        </div>
                        
                        <button 
                            type="submit" 
                            className="w-full bg-gray-200 hover:bg-white text-gray-800 font-semibold py-2 px-4 rounded shadow transition-colors duration-200 mb-4"
                            disabled={isLoading}
                        >
                            {isLoading ? 'Logging in...' : 'Log In'}
                        </button>
                    </form>
                    
                    <div className="text-center">
                        <Link to="/forgot-password" className="text-red-500 hover:underline text-sm">
                            Password forgotten?
                        </Link>
                        
                        <div className="mt-4 text-sm">
                            You don't have an account? <Link to="/register" className="text-blue-300 hover:underline">Register yourself!</Link>
                        </div>
                    </div>
                </div>

                {/* Help Button */}
                <Link to="/help" className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-2 rounded-lg shadow-md transition-colors duration-200 mb-8">
                    Need help?
                </Link>
            </div>

            {/* Footer */}
            <div className="bg-gray-900 p-4 text-sm">
                <div className="max-w-4xl mx-auto">
                    <div className="flex items-center mb-2">
                        <div className="w-6 h-6 bg-red-600 rounded-full flex items-center justify-center mr-2">
                            <span className="text-white text-xs font-bold">18</span>
                        </div>
                        <p>Gambling is prohibited for minors</p>
                    </div>

                    <h4 className="font-semibold mt-3 mb-1">FootLiveTrack approvals</h4>
                    <ul className="text-gray-400 text-xs mb-3">
                        <li>n° 0011-PS-2025-05-05</li>
                        <li>n° 0011-PH-2025-05-05</li>
                        <li>n° 0011-PO-2025-05-05</li>
                    </ul>

                    <h4 className="font-semibold mb-1">Voluntary bans of gambling</h4>
                    <p className="text-gray-400 text-xs mb-3">
                        Anyone can ask to be banned from gambling. This request is made to
                        the national gambling authority...
                    </p>
                </div>
            </div>

            {/* Bottom Bar */}
            <div className="bg-teal-600 p-4 text-xs">
                <div className="max-w-4xl mx-auto">
                    <p className="mb-2">
                        Gambling can be addictive. Play responsibly. Need help? Call the
                        free helpline 0800-240-0022 or visit loketkansspel.nl
                    </p>
                    
                    <div className="flex flex-wrap gap-4">
                        <a href="/responsible" className="hover:underline">Responsible gambling</a>
                        <a href="/terms" className="hover:underline">General Conditions of Use</a>
                        <a href="/privacy" className="hover:underline">Private Life Privacy</a>
                        <a href="/cookies" className="hover:underline">Parameter the cookies</a>
                    </div>
                </div>
            </div>
        </div>
    );
}