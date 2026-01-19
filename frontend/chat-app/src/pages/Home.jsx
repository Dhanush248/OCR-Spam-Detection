import React from 'react';
import { useNavigate } from 'react-router-dom';
import NotificationIcon from '../components/NotificationIcon';

function Home() {
  const navigate = useNavigate();
  const username = localStorage.getItem('username');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    navigate('/login');
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2>Welcome, {username}!</h2>
        <div style={styles.headerRight}>
          <NotificationIcon />
          <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
        </div>
      </div>
      <div style={styles.optionsContainer}>
        <div style={styles.card} onClick={() => navigate('/scam-detection')}>
          <h3>🛡️ Scam Detection</h3>
          <p>analyzes scam patterns and behavior to protect users from social engineering.</p>
        </div>
        <div style={styles.card} onClick={() => navigate('/messenger')}>
          <h3>💬 Secure Messenger</h3>
          <p>Chat securely with other users</p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { padding: '20px', backgroundColor: '#f0f0f0', minHeight: '100vh' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' },
  headerRight: { display: 'flex', alignItems: 'center', gap: '15px' },
  logoutBtn: { padding: '10px 20px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' },
  optionsContainer: { display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap' },
  card: { backgroundColor: 'white', padding: '40px', borderRadius: '8px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', width: '250px', cursor: 'pointer', textAlign: 'center', transition: 'transform 0.2s' }
};

export default Home;
