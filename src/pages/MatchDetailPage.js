import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaPlus, FaTimes } from 'react-icons/fa';
import { AuthContext } from '../context/AuthContext';
import { getMatchById, getBalance, placeBet } from '../services/api';
import styles from './MatchDetailPage.module.css';

const MatchDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user, isAuthenticated } = useContext(AuthContext);
    const [match, setMatch] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [balance, setBalance] = useState(0);
    const [selectedBet, setSelectedBet] = useState(null);
    const [betAmount, setBetAmount] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                setError(null);
                const data = await getMatchById(id);
                setMatch(data);

                if (isAuthenticated && user?.id) {
                    const balanceData = await getBalance(user.id);
                    setBalance(balanceData.balance || 0);
                }
            } catch (error) {
                console.error(`Failed to load match with ID ${id}:`, error);
                setError('Failed to load match details. Please try again later.');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id, isAuthenticated, user]);

    const handleClose = () => {
        navigate(-1);
    };

    const handleBetSelection = (type, value, odds) => {
        setSelectedBet({
            type,
            value,
            odds
        });
    };

    const handleBetAmountChange = (e) => {
        setBetAmount(e.target.value);
    };

    const handlePlaceBet = async () => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }

        if (!selectedBet || !betAmount || betAmount <= 0) {
            return;
        }

        try {
            const betData = {
                userId: user.id,
                matchId: match.id,
                betType: selectedBet.type,
                betValue: selectedBet.value,
                odds: selectedBet.odds,
                amount: parseFloat(betAmount)
            };

            await placeBet(betData);
            
            // Update balance after bet is placed
            const balanceData = await getBalance(user.id);
            setBalance(balanceData.balance || 0);
            
            // Reset form
            setSelectedBet(null);
            setBetAmount('');
            
            // Show success message or redirect
            navigate('/bets');
        } catch (error) {
            console.error('Error placing bet:', error);
        }
    };

    if (loading) {
        return (
            <div className={styles.container}>
                <div className={styles.header}>
                    <button className={styles.closeButton} onClick={handleClose}>
                        <FaTimes />
                    </button>
                    <div className={styles.balanceButton}>
                        <FaPlus className={styles.balanceIcon} />
                        {balance}€
                    </div>
                </div>
                <div className="text-center py-8">Loading match details...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className={styles.container}>
                <div className={styles.header}>
                    <button className={styles.closeButton} onClick={handleClose}>
                        <FaTimes />
                    </button>
                    <div className={styles.balanceButton}>
                        <FaPlus className={styles.balanceIcon} />
                        {balance}€
                    </div>
                </div>
                <div className="text-center py-8 text-red-500">{error}</div>
            </div>
        );
    }

    if (!match) {
        return (
            <div className={styles.container}>
                <div className={styles.header}>
                    <button className={styles.closeButton} onClick={handleClose}>
                        <FaTimes />
                    </button>
                    <div className={styles.balanceButton}>
                        <FaPlus className={styles.balanceIcon} />
                        {balance}€
                    </div>
                </div>
                <div className="text-center py-8">Match not found</div>
            </div>
        );
    }

    const homeTeam = match.homeTeam || {};
    const awayTeam = match.awayTeam || {};
    const homeScore = match.homeScore || 0;
    const awayScore = match.awayScore || 0;
    const status = match.status || 'UPCOMING';
    const isLive = status === 'LIVE';
    const currentMinute = match.currentMinute || 0;

    // Generate some sample odds for the UI
    const matchOdds = match.odds || {
        homeWin: 1.70,
        draw: 3.45,
        awayWin: 2.20,
        exactScores: [
            { score: '1-0', odds: 6.50 },
            { score: '2-0', odds: 8.75 },
            { score: '2-1', odds: 7.50 },
            { score: '0-0', odds: 9.00 },
            { score: '1-1', odds: 5.50 },
            { score: '2-2', odds: 12.00 },
            { score: '0-1', odds: 7.25 },
            { score: '0-2', odds: 11.50 },
            { score: '1-2', odds: 8.00 }
        ]
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <button className={styles.closeButton} onClick={handleClose}>
                    <FaTimes />
                </button>
                <div className={styles.balanceButton}>
                    <FaPlus className={styles.balanceIcon} />
                    {balance}€
                </div>
            </div>

            <div className={styles.matchInfo}>
                {isLive && currentMinute > 0 && (
                    <div className={styles.minute}>{currentMinute}′</div>
                )}
                <div className={styles.score}>
                    {homeTeam.name} {homeScore} - {awayScore} {awayTeam.name}
                </div>
            </div>

            <div className={styles.betOptionsContainer}>
                <div className={styles.betOptionsHeader}>Match Result</div>
                <div className={styles.betOptionsGrid}>
                    <div 
                        className={styles.betOption} 
                        onClick={() => handleBetSelection('MATCH_RESULT', 'HOME_WIN', matchOdds.homeWin)}
                    >
                        <div className={styles.betOptionLabel}>{homeTeam.name}</div>
                        <div className={styles.betOptionOdds}>{matchOdds.homeWin.toFixed(2)}</div>
                    </div>
                    <div 
                        className={styles.betOption}
                        onClick={() => handleBetSelection('MATCH_RESULT', 'DRAW', matchOdds.draw)}
                    >
                        <div className={styles.betOptionLabel}>Draw</div>
                        <div className={styles.betOptionOdds}>{matchOdds.draw.toFixed(2)}</div>
                    </div>
                    <div 
                        className={styles.betOption}
                        onClick={() => handleBetSelection('MATCH_RESULT', 'AWAY_WIN', matchOdds.awayWin)}
                    >
                        <div className={styles.betOptionLabel}>{awayTeam.name}</div>
                        <div className={styles.betOptionOdds}>{matchOdds.awayWin.toFixed(2)}</div>
                    </div>
                </div>

                <div className={styles.exactScoreContainer}>
                    <div className={styles.exactScoreHeader}>Exact Score</div>
                    <div className={styles.exactScoreGrid}>
                        {matchOdds.exactScores.map((scoreOption, index) => (
                            <div 
                                key={index} 
                                className={styles.exactScoreOption}
                                onClick={() => handleBetSelection('EXACT_SCORE', scoreOption.score, scoreOption.odds)}
                            >
                                <div className={styles.scoreLabel}>{scoreOption.score}</div>
                                <div className={styles.scoreOdds}>{scoreOption.odds.toFixed(2)}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {selectedBet && (
                <div className={styles.betForm}>
                    <div className={styles.selectedBet}>
                        <div className={styles.selectedBetLabel}>
                            {selectedBet.type === 'MATCH_RESULT' ? (
                                selectedBet.value === 'HOME_WIN' ? homeTeam.name :
                                selectedBet.value === 'DRAW' ? 'Draw' : awayTeam.name
                            ) : (
                                `Score ${selectedBet.value}`
                            )}
                        </div>
                        <div className={styles.selectedBetOdds}>{selectedBet.odds.toFixed(2)}</div>
                    </div>

                    <div className={styles.betInputContainer}>
                        <input
                            type="number"
                            className={styles.betInput}
                            placeholder="Bet amount"
                            value={betAmount}
                            onChange={handleBetAmountChange}
                            min="1"
                        />
                    </div>

                    <button 
                        className={styles.placeBetButton}
                        onClick={handlePlaceBet}
                        disabled={!betAmount || betAmount <= 0}
                    >
                        Place Bet
                    </button>
                </div>
            )}
        </div>
    );
};

export default MatchDetailPage;
