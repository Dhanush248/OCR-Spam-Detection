import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import ChatWindow from '../components/ChatWindow';
import Loading from '../components/Loading';
import NotificationIcon from '../components/NotificationIcon';

function SecureMessenger() {
  const [searchUsername, setSearchUsername] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [chatContacts, setChatContacts] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [contactsLoading, setContactsLoading] = useState(true);
  const navigate = useNavigate();
  const currentUser = localStorage.getItem('username');

  useEffect(() => {
    fetchChatContacts();
    const interval = setInterval(fetchChatContacts, 3000);
    return () => clearInterval(interval);
  }, []);

  const fetchChatContacts = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        'http://localhost:8000/api/chat/chat-contacts',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setChatContacts(response.data);
    } catch (err) {
      console.error('Failed to fetch contacts', err);
    } finally {
      setContactsLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchUsername.trim()) return;
    
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `http://localhost:8000/api/chat/search-user/${searchUsername}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSelectedUser(response.data);
      setSearchUsername('');
    } catch (err) {
      setError(err.response?.data?.detail || 'User not found');
      setSelectedUser(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectContact = (username) => {
    setSelectedUser({ username });
    setError('');
  };

  const handleNewMessage = () => {
    fetchChatContacts();
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2>Secure Messenger</h2>
        <div style={styles.headerRight}>
          <NotificationIcon />
          <button onClick={() => navigate('/home')} style={styles.backBtn}>Back to Home</button>
        </div>
      </div>
      
      <div style={styles.mainContainer}>
        <div style={styles.sidebar}>
          <h3 style={styles.sidebarTitle}>Chats</h3>
          
          <div style={styles.searchContainer}>
            <input
              type="text"
              placeholder="Search new user..."
              value={searchUsername}
              onChange={(e) => setSearchUsername(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              style={styles.searchInput}
            />
            <button onClick={handleSearch} style={styles.searchBtn} disabled={loading}>
              {loading ? '...' : '🔍'}
            </button>
          </div>
          
          {error && <p style={styles.error}>{error}</p>}
          
          <div style={styles.contactsList}>
            {contactsLoading ? (
              <Loading message="Loading chats..." />
            ) : chatContacts.length === 0 ? (
              <p style={styles.noChats}>No chats yet. Search for a user to start chatting!</p>
            ) : (
              chatContacts.map((contact, index) => (
                <div
                  key={index}
                  style={{
                    ...styles.contactItem,
                    backgroundColor: selectedUser?.username === contact.username ? '#e3f2fd' : 'white'
                  }}
                  onClick={() => handleSelectContact(contact.username)}
                >
                  <div style={styles.contactInfo}>
                    <div style={styles.contactHeader}>
                      <strong>{contact.username}</strong>
                      {contact.unread_count > 0 && (
                        <span style={styles.unreadBadge}>
                          {contact.unread_count}
                        </span>
                      )}
                    </div>
                    <p style={{
                      ...styles.lastMessage,
                      fontWeight: contact.unread_count > 0 ? 'bold' : 'normal',
                      color: contact.unread_count > 0 ? '#000' : '#666'
                    }}>
                      {contact.last_message}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        
        <div style={styles.chatArea}>
          {selectedUser ? (
            <div style={styles.chatContainer}>
              <div style={styles.userInfo}>
                <h3>Chat with: {selectedUser.username}</h3>
              </div>
              <ChatWindow 
                currentUser={currentUser} 
                otherUser={selectedUser.username}
                onNewMessage={handleNewMessage}
              />
            </div>
          ) : (
            <div style={styles.emptyState}>
              <h3>👋 Welcome to Secure Messenger</h3>
              <p>Select a chat from the sidebar or search for a new user to start messaging</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { padding: '10px', backgroundColor: '#f0f0f0', minHeight: '100vh' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '10px' },
  headerRight: { display: 'flex', alignItems: 'center', gap: '10px' },
  backBtn: { padding: '8px 16px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '14px' },
  mainContainer: { display: 'flex', gap: '15px', height: 'calc(100vh - 100px)', flexWrap: 'wrap' },
  sidebar: { minWidth: '280px', flex: '0 0 300px', backgroundColor: 'white', borderRadius: '8px', padding: '15px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', display: 'flex', flexDirection: 'column' },
  sidebarTitle: { marginTop: 0, marginBottom: '12px', borderBottom: '2px solid #007bff', paddingBottom: '8px', fontSize: '18px' },
  searchContainer: { display: 'flex', gap: '5px', marginBottom: '12px' },
  searchInput: { flex: 1, padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px' },
  searchBtn: { padding: '8px 12px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '14px' },
  error: { color: 'red', fontSize: '12px', marginBottom: '8px' },
  contactsList: { flex: 1, overflowY: 'auto' },
  contactItem: { padding: '10px', borderBottom: '1px solid #eee', cursor: 'pointer', transition: 'background-color 0.2s', borderRadius: '4px', marginBottom: '3px' },
  contactInfo: { display: 'flex', flexDirection: 'column', gap: '4px' },
  contactHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  unreadBadge: { backgroundColor: '#dc3545', color: 'white', borderRadius: '50%', padding: '2px 6px', fontSize: '11px', fontWeight: 'bold', minWidth: '18px', textAlign: 'center' },
  lastMessage: { margin: 0, fontSize: '12px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  noChats: { textAlign: 'center', color: '#999', fontSize: '13px', marginTop: '15px' },
  chatArea: { flex: 1, minWidth: '300px', backgroundColor: 'white', borderRadius: '8px', padding: '15px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' },
  chatContainer: { height: '100%', display: 'flex', flexDirection: 'column' },
  userInfo: { borderBottom: '1px solid #ddd', paddingBottom: '8px', marginBottom: '15px' },
  emptyState: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#999', textAlign: 'center' }
};

export default SecureMessenger;
