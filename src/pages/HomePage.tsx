import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import '../styles/pages.css';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleViewAppointments = () => {
    navigate('/appointments');
  };

  return (
    <div className="home-container">
      <header className="home-header">
        <div className="header-content">
          <h1>Smile Artistry</h1>
          <button onClick={handleLogout} className="btn-logout">
            Sign Out
          </button>
        </div>
      </header>

      <main className="home-main">
        <div className="welcome-card">
          <h2>Welcome{user?.first_name ? `, ${user.first_name}` : ''}!</h2>
          <p>You are logged into your patient portal.</p>
        </div>

        <section className="info-section">
          <h3>Quick Actions</h3>
          <div className="action-grid">
            <button onClick={handleViewAppointments} className="action-button">
              <span className="action-icon">📅</span>
              <span className="action-text">View Appointments</span>
            </button>
          </div>
        </section>

        <section className="info-section">
          <h3>Account Information</h3>
          <div className="info-grid">
            <div className="info-item">
              <label>Email</label>
              <p>{user?.email}</p>
            </div>
            {user?.first_name && (
              <div className="info-item">
                <label>Name</label>
                <p>
                  {user.first_name} {user.last_name || ''}
                </p>
              </div>
            )}
          </div>
        </section>

        <section className="info-section">
          <h3>Coming Soon</h3>
          <p className="coming-soon-text">
            Medical records and consultations will be available soon.
          </p>
        </section>
      </main>
    </div>
  );
};
