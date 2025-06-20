import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaWallet, FaTimes } from 'react-icons/fa';
import { AuthContext } from '../context/AuthContext';
import { getUserBets, getBalance } from '../services/api';
import styles from './BetsPage.module.css';
import Layout from '../components/Layout';
import { useBetSettlementWebSocket } from '../hooks/useBetSettlementWebSocket';

const BetsPage = () => {
  const { user, isAuthenticated } = useContext(AuthContext);
  const [bets, setBets] = useState([]);
  const [balance, setBalance] = useState(0);
  const [activeTab, setActiveTab] = useState('ongoing');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        if (user?.id) {
          const betsData = await getUserBets(user.id);
          setBets(betsData || []);

          const balanceData = await getBalance(user.id);
          setBalance(balanceData.balance || 0);
        }
      } catch (error) {
        console.error('Error fetching bets:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [isAuthenticated, user, navigate, location]);

  // WebSocket: refresh bets and balance on bet settlement
  useBetSettlementWebSocket(() => {
    if (user?.id) {
      // Refetch bets and balance
      (async () => {
        setLoading(true);
        try {
          const betsData = await getUserBets(user.id);
          setBets(betsData || []);
          const balanceData = await getBalance(user.id);
          setBalance(balanceData.balance || 0);
        } catch (error) {
          console.error('Error refreshing bets after settlement:', error);
        } finally {
          setLoading(false);
        }
      })();
    }
  });

  const handleClose = () => {
    navigate(-1);
  };

  // Filter bets based on active tab
  const filteredBets = bets.filter(bet => {
    if (activeTab === 'ongoing') {
      return bet.status === 'PENDING' || bet.status === 'ACTIVE';
    } else if (activeTab === 'finished') {
      return bet.status === 'LOST' || bet.status === 'WON';
    } else if (activeTab === 'won') {
      return bet.status === 'WON';
    }
    return false;
  });

  // Format date to display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, { weekday: 'long', day: '2-digit', month: '2-digit' });
  };

  // Helper to get a user-friendly bet type label
  const getBetTypeLabel = (bet) => {
    if (!bet) return '';
    switch (bet.betType) {
      case 'HOME_WIN':
        return `${bet.matchName ? bet.matchName.split(' vs ')[0] : 'Home Team'} Win`;
      case 'AWAY_WIN':
        return `${bet.matchName ? bet.matchName.split(' vs ')[1] : 'Away Team'} Win`;
      case 'DRAW':
        return 'Draw';
      case 'EXACT_SCORE':
        return `Exact Score: ${bet.exactScore || ''}`;
      case 'TOTAL_GOALS':
        return `Total Goals: ${bet.overUnderSelection} ${bet.totalGoalsValue}`;
      case 'TOTAL_GOALS_TEAM':
        return `Total Goals (${bet.team}): ${bet.overUnderSelection} ${bet.totalGoalsValue}`;
      default:
        return bet.betType;
    }
  };

  return (
    <Layout>
    <div className={styles.container}>
      <div className={styles.header}>
        <button className={styles.closeButton} onClick={handleClose}>
          <FaTimes />
        </button>
        <div className={styles.balanceButton}>
          <FaWallet className={styles.balanceIcon} />
          {Number(balance).toFixed(2)}€
        </div>
      </div>

      <h1 className={styles.title}>History</h1>

      <div className={styles.tabsContainer}>
        <div 
          className={`${styles.tab} ${activeTab === 'ongoing' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('ongoing')}
        >
          Ongoing
        </div>
        <div 
          className={`${styles.tab} ${activeTab === 'finished' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('finished')}
        >
          Finished
        </div>
        <div 
          className={`${styles.tab} ${activeTab === 'won' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('won')}
        >
          Won
        </div>
      </div>

      <div className={styles.betsContainer}>
        {loading ? (
          <div className="text-center py-8">Loading bets...</div>
        ) : filteredBets.length === 0 ? (
          <div className="text-center py-8">No bets found</div>
        ) : (
          filteredBets.map(bet => (
            <div key={bet.id} className={styles.betCard}>
              <div className={styles.betHeader}>
                <div className={styles.teamName}>
                  {getBetTypeLabel(bet)}
                </div>
                <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
                  {/* Show WON/LOST label above odds for finished bets */}
                  {bet.status === 'WON' && (
                    <div className={styles.wonLabel}>WON</div>
                  )}
                  {bet.status === 'LOST' && (
                    <div className={styles.lostLabel}>LOST</div>
                  )}
                  <div className={styles.betOdds}>
                    {bet.odds ? bet.odds.toFixed(2) : '2.20'}
                  </div>
                </div>
              </div>

              <div className={styles.matchResult}>
                {bet.matchName || bet.match || 'Match'}
              </div>

              <div className={styles.betAmount}>
                <div>Amount Bet: {bet.amount || 10}€</div>
                {bet.status === 'WON' && (
                  <div className={styles.wonGains}>
                    Amount Gained: <span className={styles.wonValue}>{(bet.payout !== undefined ? Number(bet.payout).toFixed(2) : (bet.amount && bet.odds) ? (bet.amount * bet.odds).toFixed(2) : '0.00')}€</span>
                  </div>
                )}
                {bet.status === 'LOST' && (
                  <div className={styles.lostGains}>
                    Amount Gained: <span className={styles.lostValue}>0.00€</span>
                  </div>
                )}
                {(bet.status !== 'WON' && bet.status !== 'LOST') && (
                  <div>
                    Possible Gains: {(bet.amount && bet.odds) ? (bet.amount * bet.odds).toFixed(2) : '0.00'}€
                  </div>
                )}
              </div>

              <div className={styles.betDate}>
                {bet.placedAt ? formatDate(bet.placedAt) : formatDate(new Date())}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
    </Layout>
  );
};

export default BetsPage;
