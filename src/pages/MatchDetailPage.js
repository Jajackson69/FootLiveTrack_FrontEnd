import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaPlus, FaTimes } from 'react-icons/fa';
import { AuthContext } from '../context/AuthContext';
import { getMatchById, getBalance, placeBet } from '../services/api';
import styles from './MatchDetailPage.module.css';
import { teamImages, defaultImage } from '../data/teamImages';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';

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

        // WebSocket for live updates
        const socket = new SockJS(`${process.env.REACT_APP_API_URL}/matches/socket`);
        const stompClient = new Client({
            webSocketFactory: () => socket,
            onConnect: () => {
                stompClient.subscribe('/topic/matches', (message) => {
                    if (message.body) {
                        const updatedMatch = JSON.parse(message.body);
                        if (updatedMatch.id && String(updatedMatch.id) === String(id)) {
                            setMatch(updatedMatch);
                        }
                    }
                });
            },
            onDisconnect: () => {
                // Optionally handle disconnect
            },
            debug: (str) => {
                // Optionally log debug info
            },
        });
        stompClient.activate();

        return () => {
            stompClient.deactivate();
        };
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

    const handlePlaceBet = async (betData) => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }

        try {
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

    const getTeamImage = (teamName) => teamImages[teamName] || defaultImage;

    if (loading) {
        return (
            <div className={styles.container}>
                <div className={styles.header}>
                    <button className={styles.closeButton} onClick={handleClose}>
                        <FaTimes />
                    </button>
                    <div className={styles.balanceButton}>
                        <FaPlus className={styles.balanceIcon} />
                        {Number(balance).toFixed(2)}€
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
                        {Number(balance).toFixed(2)}€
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
                        {Number(balance).toFixed(2)}€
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

    // Parse dynamic odds from backend JSON fields
    let totalGoalsOdds = [];
    let totalGoalsPerTeam = { home: [], away: [] };
    try {
        if (match.totalGoalsOddsJson) {
            const parsed = JSON.parse(match.totalGoalsOddsJson);
            totalGoalsOdds = Object.entries(parsed).map(([line, odds]) => ({ line: parseFloat(line), odds: parseFloat(odds) }));
        }
        if (match.totalGoalsPerTeamOddsJson) {
            const parsed = JSON.parse(match.totalGoalsPerTeamOddsJson);
            totalGoalsPerTeam = {
                home: parsed.home ? Object.entries(parsed.home).map(([line, odds]) => ({ line: parseFloat(line), odds: parseFloat(odds) })) : [],
                away: parsed.away ? Object.entries(parsed.away).map(([line, odds]) => ({ line: parseFloat(line), odds: parseFloat(odds) })) : []
            };
        }
    } catch (e) {
        // fallback to empty if parsing fails
    }

    // Generate some sample odds for the UI
    const matchOdds = {
        homeWin: match.oddsHome || 1.70,
        draw: match.oddsDraw || 3.45,
        awayWin: match.oddsAway || 2.20,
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
        ],
        totalGoals: totalGoalsOdds,
        totalGoalsPerTeam: totalGoalsPerTeam
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <button className={styles.closeButton} onClick={handleClose}>
                    <FaTimes />
                </button>
                <div className={styles.balanceButton}>
                    <FaPlus className={styles.balanceIcon} />
                    {Number(balance).toFixed(2)}€
                </div>
            </div>

            {/* Team images and names */}
            <div className={styles.teamsRow}>
                <div className={styles.teamBlock}>
                    <img src={getTeamImage(homeTeam.name || match.homeTeam)} alt={homeTeam.name} className={styles.teamImage} />
                    <div className={styles.teamName}>{homeTeam.name || match.homeTeam}</div>
                </div>
                <div className={styles.vsBlock}>vs</div>
                <div className={styles.teamBlock}>
                    <img src={getTeamImage(awayTeam.name || match.awayTeam)} alt={awayTeam.name} className={styles.teamImage} />
                    <div className={styles.teamName}>{awayTeam.name || match.awayTeam}</div>
                </div>
            </div>

            <div className={styles.matchInfo}>
                {isLive && currentMinute > 0 && (
                    <div className={styles.minute}>{currentMinute}′</div>
                )}
                <div className={styles.score}>
                    {homeScore} - {awayScore}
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

                {/* Total Goals (Over/Under) Section */}
                <div className={styles.totalGoalsContainer} style={{ marginTop: 32 }}>
                    <div className={styles.totalGoalsHeader}>Total Goals (Over/Under)</div>
                    <div className={styles.totalGoalsGrid}>
                        {matchOdds.totalGoals.map((goalOption, idx) => (
                            <React.Fragment key={goalOption.line}>
                                <div
                                    className={styles.totalGoalsOption}
                                    onClick={() => handleBetSelection('TOTAL_GOALS_OVER', goalOption.line, goalOption.odds)}
                                >
                                    <div className={styles.totalGoalsLabel}>Over {goalOption.line}</div>
                                    <div className={styles.totalGoalsOdds}>{goalOption.odds.toFixed(2)}</div>
                                </div>
                                <div
                                    className={styles.totalGoalsOption}
                                    onClick={() => handleBetSelection('TOTAL_GOALS_UNDER', goalOption.line, goalOption.odds)}
                                >
                                    <div className={styles.totalGoalsLabel}>Under {goalOption.line}</div>
                                    <div className={styles.totalGoalsOdds}>{goalOption.odds.toFixed(2)}</div>
                                </div>
                            </React.Fragment>
                        ))}
                    </div>
                </div>

                {/* Total Goals Per Team Section */}
                <div className={styles.totalGoalsContainer} style={{ marginTop: 32 }}>
                    <div className={styles.totalGoalsHeader}>Total Goals Per Team</div>
                    <div className={styles.totalGoalsPerTeamGroup}>
                        <div className={styles.totalGoalsPerTeamLabel}>{homeTeam.name} Goals</div>
                        <div className={styles.totalGoalsGrid}>
                            {matchOdds.totalGoalsPerTeam.home.map((goalOption, idx) => (
                                <React.Fragment key={goalOption.line}>
                                    <div
                                        className={styles.totalGoalsOption}
                                        onClick={() => handleBetSelection('TOTAL_GOALS_TEAM_OVER_HOME', goalOption.line, goalOption.odds)}
                                    >
                                        <div className={styles.totalGoalsLabel}>Over {goalOption.line}</div>
                                        <div className={styles.totalGoalsOdds}>{goalOption.odds.toFixed(2)}</div>
                                    </div>
                                    <div
                                        className={styles.totalGoalsOption}
                                        onClick={() => handleBetSelection('TOTAL_GOALS_TEAM_UNDER_HOME', goalOption.line, goalOption.odds)}
                                    >
                                        <div className={styles.totalGoalsLabel}>Under {goalOption.line}</div>
                                        <div className={styles.totalGoalsOdds}>{goalOption.odds.toFixed(2)}</div>
                                    </div>
                                </React.Fragment>
                            ))}
                        </div>
                        <div className={styles.totalGoalsPerTeamLabel}>{awayTeam.name} Goals</div>
                        <div className={styles.totalGoalsGrid}>
                            {matchOdds.totalGoalsPerTeam.away.map((goalOption, idx) => (
                                <React.Fragment key={goalOption.line}>
                                    <div
                                        className={styles.totalGoalsOption}
                                        onClick={() => handleBetSelection('TOTAL_GOALS_TEAM_OVER_AWAY', goalOption.line, goalOption.odds)}
                                    >
                                        <div className={styles.totalGoalsLabel}>Over {goalOption.line}</div>
                                        <div className={styles.totalGoalsOdds}>{goalOption.odds.toFixed(2)}</div>
                                    </div>
                                    <div
                                        className={styles.totalGoalsOption}
                                        onClick={() => handleBetSelection('TOTAL_GOALS_TEAM_UNDER_AWAY', goalOption.line, goalOption.odds)}
                                    >
                                        <div className={styles.totalGoalsLabel}>Under {goalOption.line}</div>
                                        <div className={styles.totalGoalsOdds}>{goalOption.odds.toFixed(2)}</div>
                                    </div>
                                </React.Fragment>
                            ))}
                        </div>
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
                            ) : selectedBet.type === 'EXACT_SCORE' ? (
                                `Score ${selectedBet.value}`
                            ) : selectedBet.type.startsWith('TOTAL_GOALS_TEAM') ? (
                                `${selectedBet.type.includes('OVER') ? 'Over' : 'Under'} ${selectedBet.value} Goals (${selectedBet.type.includes('HOME') ? homeTeam.name : awayTeam.name})`
                            ) : selectedBet.type.startsWith('TOTAL_GOALS') ? (
                                `${selectedBet.type === 'TOTAL_GOALS_OVER' ? 'Over' : 'Under'} ${selectedBet.value} Goals`
                            ) : null}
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

                    {/* Show potential gain if betAmount is valid */}
                    {betAmount && !isNaN(betAmount) && parseFloat(betAmount) > 0 && (
                        <div className={styles.potentialGain}>
                            Potential Winnings: <span className={styles.potentialGainValue}>€{(parseFloat(betAmount) * selectedBet.odds).toFixed(2)}</span>
                        </div>
                    )}

                    <button 
                        className={styles.placeBetButton}
                        onClick={async () => {
                            if (!betAmount || betAmount <= 0) return;
                            // Build correct betData for backend
                            let betData;
                            if (selectedBet.type === 'MATCH_RESULT') {
                                betData = {
                                    matchId: match.id,
                                    betType: selectedBet.value,
                                    amount: parseFloat(betAmount)
                                };
                            } else if (selectedBet.type === 'EXACT_SCORE') {
                                betData = {
                                    matchId: match.id,
                                    betType: 'EXACT_SCORE',
                                    exactScore: selectedBet.value,
                                    amount: parseFloat(betAmount)
                                };
                            } else if (selectedBet.type.startsWith('TOTAL_GOALS_TEAM')) {
                                betData = {
                                    matchId: match.id,
                                    betType: 'TOTAL_GOALS_TEAM',
                                    team: selectedBet.type.includes('HOME') ? 'HOME' : 'AWAY',
                                    totalGoalsValue: parseFloat(selectedBet.value),
                                    overUnderSelection: selectedBet.type.includes('OVER') ? 'OVER' : 'UNDER',
                                    amount: parseFloat(betAmount)
                                };
                            } else if (selectedBet.type.startsWith('TOTAL_GOALS')) {
                                betData = {
                                    matchId: match.id,
                                    betType: 'TOTAL_GOALS',
                                    totalGoalsValue: parseFloat(selectedBet.value),
                                    overUnderSelection: selectedBet.type === 'TOTAL_GOALS_OVER' ? 'OVER' : 'UNDER',
                                    amount: parseFloat(betAmount)
                                };
                            }
                            await handlePlaceBet(betData);
                        }}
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
