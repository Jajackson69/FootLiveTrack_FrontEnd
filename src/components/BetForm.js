import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { getBalance } from '../services/api';

const BetForm = ({ match, onBetPlaced }) => {
    const { user, isAuthenticated } = useContext(AuthContext);
    const [betAmount, setBetAmount] = useState('');
    const [selectedOutcome, setSelectedOutcome] = useState(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const outcomes = [
        { id: 'home', name: match.team1 || match.homeTeam, odds: match.odds1 || 1.5 },
        { id: 'draw', name: 'Draw', odds: match.oddsDraw || 3.5 },
        { id: 'away', name: match.team2 || match.awayTeam, odds: match.odds2 || 2.0 }
    ];

    const handleOutcomeSelect = (outcomeId) => {
        setSelectedOutcome(outcomeId);
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!isAuthenticated) {
            setError('Please log in to place a bet');
            return;
        }
        
        if (!selectedOutcome) {
            setError('Please select an outcome');
            return;
        }
        
        if (!betAmount || isNaN(betAmount) || parseFloat(betAmount) <= 0) {
            setError('Please enter a valid bet amount');
            return;
        }
        
        try {
            setIsLoading(true);
            setError('');
            setSuccess('');
            
            // In a real implementation, we would call an API to place the bet
            // For now, we'll simulate a successful bet placement
            
            // Check if user has sufficient balance
            const balanceData = await getBalance(user.id);
            const currentBalance = balanceData.balance || 0;
            
            if (parseFloat(betAmount) > currentBalance) {
                setError('Insufficient balance. Please add funds to your account.');
                return;
            }
            
            // Simulate API call delay
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // Calculate potential winnings
            const selectedOdds = outcomes.find(o => o.id === selectedOutcome).odds;
            const potentialWinnings = parseFloat(betAmount) * selectedOdds;
            
            setSuccess(`Bet placed successfully! Potential winnings: €${potentialWinnings.toFixed(2)}`);
            setBetAmount('');
            setSelectedOutcome(null);
            
            if (onBetPlaced) {
                onBetPlaced({
                    matchId: match.id,
                    outcome: selectedOutcome,
                    amount: parseFloat(betAmount),
                    odds: selectedOdds,
                    potentialWinnings
                });
            }
            
        } catch (error) {
            console.error('Error placing bet:', error);
            setError('Failed to place bet. Please try again later.');
        } finally {
            setIsLoading(false);
        }
    };

    if (!isAuthenticated) {
        return (
            <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg text-center">
                <p className="text-yellow-800 mb-2">Sign in to place bets</p>
                <a 
                    href="/login" 
                    className="inline-block bg-betclic-red hover:bg-red-700 text-white font-bold py-2 px-4 rounded text-sm transition-colors"
                >
                    Login
                </a>
            </div>
        );
    }

    return (
        <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-bold text-lg mb-3">Place a Bet</h4>
            
            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm">
                    {error}
                </div>
            )}
            
            {success && (
                <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg mb-4 text-sm">
                    {success}
                </div>
            )}
            
            <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                    Select Outcome
                </label>
                <div className="flex space-x-2">
                    {outcomes.map(outcome => (
                        <button
                            key={outcome.id}
                            type="button"
                            onClick={() => handleOutcomeSelect(outcome.id)}
                            className={`flex-1 py-2 px-3 rounded text-sm font-medium transition-colors ${
                                selectedOutcome === outcome.id
                                    ? 'bg-betclic-red text-white'
                                    : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                            }`}
                        >
                            <div>{outcome.name}</div>
                            <div className="font-bold">{outcome.odds.toFixed(2)}</div>
                        </button>
                    ))}
                </div>
            </div>
            
            <form onSubmit={handleSubmit}>
                <div className="mb-4">
                    <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="betAmount">
                        Bet Amount (€)
                    </label>
                    <input
                        id="betAmount"
                        type="number"
                        min="1"
                        step="0.5"
                        value={betAmount}
                        onChange={(e) => setBetAmount(e.target.value)}
                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                        placeholder="Enter amount"
                        required
                    />
                </div>
                
                {selectedOutcome && betAmount && !isNaN(betAmount) && parseFloat(betAmount) > 0 && (
                    <div className="mb-4 bg-gray-100 p-3 rounded-lg">
                        <p className="text-sm text-gray-600">Potential Winnings:</p>
                        <p className="font-bold text-lg">
                            €{(parseFloat(betAmount) * outcomes.find(o => o.id === selectedOutcome).odds).toFixed(2)}
                        </p>
                    </div>
                )}
                
                <button
                    type="submit"
                    className="w-full bg-betclic-red hover:bg-red-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline transition-colors"
                    disabled={isLoading || !selectedOutcome || !betAmount}
                >
                    {isLoading ? 'Processing...' : 'Place Bet'}
                </button>
            </form>
        </div>
    );
};

export default BetForm;
