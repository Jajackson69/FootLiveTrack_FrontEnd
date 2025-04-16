import React, { useState, useEffect } from 'react';
import { fetchMatches } from '../services/api';

function Home() {
    const [matches, setMatches] = useState([]);

    useEffect(() => {
        const getMatches = async () => {
            const data = await fetchMatches();
            setMatches(data);
        };
        getMatches();
    }, []);

    return (
        <div className="bg-gray-100 min-h-screen p-4">
            <h1 className="text-2xl font-bold text-center text-red-600 mb-6">FootLiveTrack</h1>
            <div className="flex flex-col gap-6">
                {matches.map((match) => (
                    <div
                        key={match.id}
                        className="bg-white rounded-2xl shadow-md overflow-hidden"
                    >
                        <div className="w-full h-40 bg-black relative">
                            <img
                                src={match.imageUrl || 'https://via.placeholder.com/400x160'}
                                alt="Match Preview"
                                className="object-cover w-full h-full opacity-80"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent p-4 flex flex-col justify-end">
                                <div className="text-white font-bold text-lg">{match.team1} vs {match.team2}</div>
                                <div className="text-sm text-gray-300">{match.league || 'League'} · {match.time || '20:45'}</div>
                            </div>
                        </div>
                        <div className="flex justify-around p-4 bg-yellow-300 text-black text-sm font-semibold">
                            <button className="px-4 py-2 rounded bg-white hover:bg-gray-100">
                                {match.odds1 || '1.20'}
                            </button>
                            <button className="px-4 py-2 rounded bg-white hover:bg-gray-100">
                                {match.oddsDraw || '3.90'}
                            </button>
                            <button className="px-4 py-2 rounded bg-white hover:bg-gray-100">
                                {match.odds2 || '4.60'}
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Home;
