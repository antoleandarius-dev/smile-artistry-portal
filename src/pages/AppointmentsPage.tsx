import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { appointmentsApi, type Appointment } from '../api/appointments';
import '../styles/appointments.css';

export const AppointmentsPage: React.FC = () => {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadAppointments();
  }, []);

  const loadAppointments = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await appointmentsApi.getMyAppointments();
      
      // Sort appointments by scheduled_at (upcoming first)
      const sorted = response.data.sort((a, b) => {
        return new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime();
      });
      
      setAppointments(sorted);
    } catch (err) {
      console.error('Failed to load appointments:', err);
      setError('Failed to load appointments. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadgeClass = (status: string): string => {
    switch (status) {
      case 'scheduled':
        return 'badge-scheduled';
      case 'completed':
        return 'badge-completed';
      case 'cancelled':
        return 'badge-cancelled';
      case 'no_show':
        return 'badge-no-show';
      default:
        return 'badge-default';
    }
  };

  const getStatusLabel = (status: string): string => {
    return status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ');
  };

  const handleAppointmentClick = (appointmentId: number) => {
    navigate(`/appointments/${appointmentId}`);
  };

  return (
    <div className="appointments-container">
      <header className="appointments-header">
        <h1>My Appointments</h1>
      </header>

      <main className="appointments-main">
        {loading && (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading appointments...</p>
          </div>
        )}

        {!loading && error && (
          <div className="error-state">
            <p className="error-message">{error}</p>
            <button onClick={loadAppointments} className="btn-retry">
              Retry
            </button>
          </div>
        )}

        {!loading && !error && appointments.length === 0 && (
          <div className="empty-state">
            <p className="empty-title">No Appointments</p>
            <p className="empty-subtitle">
              You don't have any appointments scheduled yet.
            </p>
          </div>
        )}

        {!loading && !error && appointments.length > 0 && (
          <div className="appointments-list">
            {appointments.map((appointment) => (
              <div
                key={appointment.id}
                className="appointment-card"
                onClick={() => handleAppointmentClick(appointment.id)}
              >
                <div className="appointment-header">
                  <h3 className="doctor-name">{appointment.doctor_name}</h3>
                  <span className={`badge ${getStatusBadgeClass(appointment.status)}`}>
                    {getStatusLabel(appointment.status)}
                  </span>
                </div>

                <div className="appointment-body">
                  <div className="appointment-detail-row">
                    <span className="detail-label">Date & Time</span>
                    <span className="detail-value">
                      {formatDateTime(appointment.scheduled_at)}
                    </span>
                  </div>

                  <div className="appointment-detail-row">
                    <span className="detail-label">Type</span>
                    <span className="detail-value">
                      {appointment.appointment_type === 'tele'
                        ? 'Tele-consult'
                        : 'In-clinic'}
                    </span>
                  </div>

                  {appointment.branch_name && (
                    <div className="appointment-detail-row">
                      <span className="detail-label">Branch</span>
                      <span className="detail-value">{appointment.branch_name}</span>
                    </div>
                  )}

                  {appointment.appointment_type === 'tele' && (
                    <div className={`tele-consult-indicator ${
                      appointment.tele_session_status === 'started' ? 'active' : ''
                    }`}>
                      <span className="indicator-icon">📞</span>
                      <span>
                        {appointment.tele_session_status === 'started'
                          ? '🟢 Consultation in progress - Tap to join'
                          : 'Tele-consult scheduled'}
                      </span>
                    </div>
                  )}
                </div>

                <div className="appointment-footer">
                  <span className="tap-hint">Tap to view details</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
