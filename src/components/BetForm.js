import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { getBalance } from '../services/api';

const BET_TYPES = [
  { id: 'match_result', label: 'Match Result (1X2)' },
  { id: 'total_goals', label: 'Total Goals (Over/Under)' }
];

const OVER_UNDER_OPTIONS = [
  { id: 'OVER', label: 'Over' },
  { id: 'UNDER', label: 'Under' }
];

const BetForm = ({ match, onBetPlaced }) => {
  const { user, isAuthenticated } = useContext(AuthContext);
  const [betType, setBetType] = useState('match_result');
  const [betAmount, setBetAmount] = useState('');
  const [selectedOutcome, setSelectedOutcome] = useState(null);
  const [totalGoalsValue, setTotalGoalsValue] = useState('2.5');
  const [overUnderSelection, setOverUnderSelection] = useState('OVER');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const outcomes = [
    { id: 'home', name: match.team1 || match.homeTeam, odds: match.odds1 || 1.5 },
    { id: 'draw', name: 'Draw', odds: match.oddsDraw || 3.5 },
    { id: 'away', name: match.team2 || match.awayTeam, odds: match.odds2 || 2.0 }
  ];

  const handleBetTypeChange = (type) => {
    setBetType(type);
    setError('');
    setSuccess('');
    setSelectedOutcome(null);
  };

  const handleOutcomeSelect = (outcomeId) => {
    setSelectedOutcome(outcomeId);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!isAuthenticated) {
      setError('Please log in to place a bet');
      return;
    }
    if (!betAmount || isNaN(betAmount) || parseFloat(betAmount) <= 0) {
      setError('Please enter a valid bet amount');
      return;
    }
    if (betType === 'match_result' && !selectedOutcome) {
      setError('Please select an outcome');
      return;
    }
    if (betType === 'total_goals') {
      if (!totalGoalsValue || isNaN(totalGoalsValue)) {
        setError('Please enter a valid total goals value');
        return;
      }
      if (!overUnderSelection) {
        setError('Please select Over or Under');
        return;
      }
    }

    try {
      setIsLoading(true);
      // Check balance
      const balanceData = await getBalance(user.id);
      const currentBalance = balanceData.balance || 0;
      if (parseFloat(betAmount) > currentBalance) {
        setError('Insufficient balance. Please add funds to your account.');
        return;
      }
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      // Calculate odds and potential winnings
      let odds = 1.0;
      let betPayload = { matchId: match.id, amount: parseFloat(betAmount) };
      if (betType === 'match_result') {
        const outcome = outcomes.find(o => o.id === selectedOutcome);
        odds = outcome.odds;
        betPayload = {
          ...betPayload,
          betType: selectedOutcome === 'home' ? 'HOME_WIN' : selectedOutcome === 'away' ? 'AWAY_WIN' : 'DRAW',
        };
      } else if (betType === 'total_goals') {
        odds = 1.9; // Placeholder odds for total goals
        betPayload = {
          ...betPayload,
          betType: 'TOTAL_GOALS',
          totalGoalsValue: parseFloat(totalGoalsValue),
          overUnderSelection
        };
      }
      const potentialWinnings = parseFloat(betAmount) * odds;
      setSuccess(`Bet placed successfully! Potential winnings: €${potentialWinnings.toFixed(2)}`);
      setBetAmount('');
      setSelectedOutcome(null);
      setTotalGoalsValue('2.5');
      setOverUnderSelection('OVER');
      if (onBetPlaced) {
        onBetPlaced({ ...betPayload, odds, potentialWinnings });
      }
    } catch (error) {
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

  // Odds for display
  let displayOdds = 1.0;
  if (betType === 'match_result' && selectedOutcome) {
    displayOdds = outcomes.find(o => o.id === selectedOutcome)?.odds || 1.0;
  } else if (betType === 'total_goals') {
    displayOdds = 1.9;
  }

  return (
    <div className="bg-gray-50 p-4 rounded-lg">
      <h4 className="font-bold text-lg mb-3">Place a Bet</h4>
      {/* Bet type selector */}
      <div className="flex mb-4 space-x-2">
        {BET_TYPES.map(type => (
          <button
            key={type.id}
            type="button"
            onClick={() => handleBetTypeChange(type.id)}
            className={`flex-1 py-2 px-3 rounded text-sm font-medium transition-colors ${
              betType === type.id
                ? 'bg-betclic-red text-white'
                : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            {type.label}
          </button>
        ))}
      </div>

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

      <form onSubmit={handleSubmit}>
        {betType === 'match_result' && (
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
        )}
        {betType === 'total_goals' && (
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              Total Goals Line
            </label>
            <input
              type="number"
              min="0.5"
              step="0.5"
              value={totalGoalsValue}
              onChange={e => setTotalGoalsValue(e.target.value)}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              placeholder="e.g. 2.5"
              required
            />
            <div className="flex mt-2 space-x-2">
              {OVER_UNDER_OPTIONS.map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setOverUnderSelection(opt.id)}
                  className={`flex-1 py-2 px-3 rounded text-sm font-medium transition-colors ${
                    overUnderSelection === opt.id
                      ? 'bg-betclic-red text-white'
                      : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <div className="mt-2 text-sm text-gray-600">Odds: <span className="font-bold">1.90</span></div>
          </div>
        )}
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="betAmount">
            Bet Amount (€)
          </label>
          <input
            id="betAmount"
            type="number"
            min="0.01"
            step="0.5"
            value={betAmount}
            onChange={e => setBetAmount(e.target.value)}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            placeholder="Enter amount"
            required
          />
        </div>
        {betAmount && !isNaN(betAmount) && parseFloat(betAmount) > 0 && (
          <div className="mb-4 bg-gray-100 p-3 rounded-lg">
            <p className="text-sm text-gray-600">Potential Winnings:</p>
            <p className="font-bold text-lg">
              €{(parseFloat(betAmount) * displayOdds).toFixed(2)}
            </p>
          </div>
        )}
        <button
          type="submit"
          className="w-full bg-betclic-red hover:bg-red-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline transition-colors"
          disabled={isLoading || !betAmount || (betType === 'match_result' && !selectedOutcome)}
        >
          {isLoading ? 'Processing...' : 'Place Bet'}
        </button>
      </form>
    </div>
  );
};

export default BetForm;
