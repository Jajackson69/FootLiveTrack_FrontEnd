import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaPlus, FaCheck, FaUser, FaWallet } from 'react-icons/fa';
import { AuthContext } from '../context/AuthContext';
import { getAllMatches, getBalance } from '../services/api';
import styles from './HomePage.module.css';
import Layout from '../components/Layout';

const HomePage = () => {
  const { user, isAuthenticated } = useContext(AuthContext);
  const [matches, setMatches] = useState([]);
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const matchesData = await getAllMatches();
        setMatches(matchesData);
      } catch (error) {
        console.error('Error fetching matches:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    const fetchBalance = async () => {
      if (isAuthenticated && user?.id) {
        try {
          const balanceData = await getBalance(user.id);
          setBalance(balanceData.balance || 0);
        } catch (error) {
          setBalance(0);
        }
      }
    };
    fetchBalance();
  }, [isAuthenticated, user]);

  const handleMatchClick = (matchId) => {
    navigate(`/matches/${matchId}`);
  };

  const handleBetsClick = () => {
    navigate('/bets');
  };

  const handleProfileClick = () => {
    navigate('/account');
  };

  // Function to determine if a match is tomorrow
  const isTomorrow = (matchDate) => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const match = new Date(matchDate);

    return match.getDate() === tomorrow.getDate() &&
        match.getMonth() === tomorrow.getMonth() &&
        match.getFullYear() === tomorrow.getFullYear();
  };

  // Function to format match time
  const formatMatchTime = (matchDate) => {
    const date = new Date(matchDate);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
      <Layout>
        <div className={styles.container}>
          <div className={styles.header}>
            <div className={styles.logo}>FootLiveTrack</div>
            <div className={styles.headerRight}>
              <button className={styles.balanceButton} onClick={() => navigate('/account')}>
                <FaWallet className={styles.balanceIcon} />
                {typeof balance === 'string' ? balance : Number(balance).toFixed(2)}€
              </button>
              <button className={styles.iconButton} onClick={handleBetsClick}>
                <FaCheck />
              </button>
              <button className={styles.iconButton} onClick={handleProfileClick}>
                <FaUser />
              </button>
            </div>
          </div>

          <div className={styles.matchesContainer}>
            {loading ? (
                <div className="text-center py-8">Loading matches...</div>
            ) : (
                matches.map((match) => (
                    <div
                        key={match.id}
                        className={styles.matchCard}
                        onClick={() => handleMatchClick(match.id)}
                    >
                      <div className={styles.matchHeader}>
                        <img
                            src={match.homeTeam.logoUrl || 'https://via.placeholder.com/80'}
                            alt={match.homeTeam.name}
                            className={styles.teamLogo}
                        />

                        <div className={styles.scoreContainer}>
                          {isTomorrow(match.startTime) && (
                              <div className={styles.tomorrowLabel}>Tomorrow</div>
                          )}
                          <div className={styles.matchTime}>
                            {formatMatchTime(match.startTime)}
                          </div>
                          <div className={styles.teamName}>{match.homeTeam.name}</div>
                        </div>

                        <div className={styles.vs}>-</div>

                        <div className={styles.scoreContainer}>
                          <div className={styles.matchTime}>
                            {match.status === 'LIVE' && match.currentMinute ? `${match.currentMinute}'` : ''}
                          </div>
                          <div className={styles.teamName}>{match.awayTeam.name}</div>
                        </div>

                        <img
                            src={match.awayTeam.logoUrl || 'https://via.placeholder.com/80'}
                            alt={match.awayTeam.name}
                            className={styles.teamLogo}
                        />
                      </div>

                      <div className={styles.betOptions}>
                        <div className={styles.betOption}>
                          <div className={styles.betTeam}>{match.homeTeam.shortName || match.homeTeam.name}</div>
                          <div className={styles.betOdds}>
                            {match.odds && match.odds.homeWin ? match.odds.homeWin.toFixed(2) : '1.70'}
                          </div>
                          <div className={styles.progressBar}>
                            <div
                                className={`${styles.progressFill} ${styles.homeProgress}`}
                                style={{ width: '40%' }}
                            ></div>
                          </div>
                        </div>

                        <div className={styles.betOption}>
                          <div className={styles.betTeam}>Draw</div>
                          <div className={styles.betOdds}>
                            {match.odds && match.odds.draw ? match.odds.draw.toFixed(2) : '3.45'}
                          </div>
                          <div className={styles.progressBar}>
                            <div
                                className={`${styles.progressFill} ${styles.drawProgress}`}
                                style={{ width: '30%' }}
                            ></div>
                          </div>
                        </div>

                        <div className={styles.betOption}>
                          <div className={styles.betTeam}>{match.awayTeam.shortName || match.awayTeam.name}</div>
                          <div className={styles.betOdds}>
                            {match.odds && match.odds.awayWin ? match.odds.awayWin.toFixed(2) : '2.20'}
                          </div>
                          <div className={styles.progressBar}>
                            <div
                                className={`${styles.progressFill} ${styles.awayProgress}`}
                                style={{ width: '30%' }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    </div>
                ))
            )}
          </div>
        </div>
      </Layout>
  );
};

export default HomePage;
