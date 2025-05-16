import React, { useState, useContext } from 'react';
import Layout from '../components/Layout';
import { AuthContext } from '../context/AuthContext';
import MatchesList from '../components/MatchesList';

export default function MatchesPage() {
    const { isAuthenticated } = useContext(AuthContext);
    const [showLiveOnly, setShowLiveOnly] = useState(false);

    return (
        <Layout>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Football Matches</h2>
                <div className="flex space-x-2">
                    <button 
                        onClick={() => setShowLiveOnly(false)}
                        className={`px-4 py-2 rounded-lg ${!showLiveOnly ? 'bg-betclic-red text-white' : 'bg-gray-200 text-gray-700'}`}
                    >
                        All Matches
                    </button>
                    <button 
                        onClick={() => setShowLiveOnly(true)}
                        className={`px-4 py-2 rounded-lg ${showLiveOnly ? 'bg-betclic-red text-white' : 'bg-gray-200 text-gray-700'}`}
                    >
                        Live Matches
                    </button>
                </div>
            </div>
            
            <MatchesList showLiveOnly={showLiveOnly} />
            
            {!isAuthenticated && (
                <div className="mt-8 bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
                    <p className="text-yellow-800">
                        Sign in to place bets and track your wagers in real-time!
                    </p>
                </div>
            )}
        </Layout>
    );
}
