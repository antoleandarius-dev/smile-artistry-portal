import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { appointmentsApi, type Appointment } from '../api/appointments';
import { JoinConsultationButton } from '../components/JoinConsultationButton';
import '../styles/appointments.css';

export const AppointmentDetailPage: React.FC = () => {
  const navigate = useNavigate();
  const { appointmentId } = useParams<{ appointmentId: string }>();
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadAppointmentDetail();
  }, [appointmentId]);

  const loadAppointmentDetail = async () => {
    if (!appointmentId) {
      setError('Invalid appointment ID');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await appointmentsApi.getAppointmentDetail(parseInt(appointmentId));
      setAppointment(data);
    } catch (err) {
      console.error('Failed to load appointment detail:', err);
      setError('Failed to load appointment details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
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

  const handleBackClick = () => {
    navigate('/appointments');
  };

  return (
    <div className="appointment-detail-container">
      <header className="appointment-detail-header">
        <button onClick={handleBackClick} className="btn-back">
          ← Back
        </button>
        <h1>Appointment Details</h1>
      </header>

      <main className="appointment-detail-main">
        {loading && (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading appointment...</p>
          </div>
        )}

        {!loading && error && (
          <div className="error-state">
            <p className="error-message">{error}</p>
            <button onClick={loadAppointmentDetail} className="btn-retry">
              Retry
            </button>
          </div>
        )}

        {!loading && !error && appointment && (
          <div className="appointment-detail-card">
            <div className="detail-section">
              <div className="section-header">
                <h2>{appointment.doctor_name}</h2>
                <span className={`badge ${getStatusBadgeClass(appointment.status)}`}>
                  {getStatusLabel(appointment.status)}
                </span>
              </div>
            </div>

            <div className="detail-section">
              <h3 className="section-title">Appointment Information</h3>
              <div className="detail-field">
                <label>Date & Time</label>
                <p>{formatDateTime(appointment.scheduled_at)}</p>
              </div>

              <div className="detail-field">
                <label>Type</label>
                <p>
                  {appointment.appointment_type === 'tele'
                    ? 'Tele-consult'
                    : 'In-clinic'}
                </p>
              </div>

              <div className="detail-field">
                <label>Duration</label>
                <p>{appointment.duration_minutes} minutes</p>
              </div>

              {appointment.branch_name && (
                <div className="detail-field">
                  <label>Branch</label>
                  <p>{appointment.branch_name}</p>
                </div>
              )}

              {appointment.notes && (
                <div className="detail-field">
                  <label>Notes</label>
                  <p>{appointment.notes}</p>
                </div>
              )}
            </div>

            {appointment.appointment_type === 'tele' && (
              <div className="detail-section tele-section">
                <div className="tele-consult-info">
                  <span className="info-icon">📞</span>
                  <div className="info-content">
                    <p className="info-title">Tele-consult Scheduled</p>
                    <p className="info-subtitle">
                      {appointment.tele_session_status === 'started'
                        ? 'The consultation is in progress. Click below to join.'
                        : appointment.tele_session_status === 'ended'
                        ? 'The consultation has ended.'
                        : "You'll be able to join the consultation at the scheduled time."}
                    </p>
                  </div>
                </div>

                {/* Show join button only if session is started and appointment is not completed/cancelled */}
                {appointment.tele_session_status === 'started' &&
                  appointment.status === 'in_call' && (
                    <JoinConsultationButton
                      appointmentId={appointment.id}
                      className="tele-join-button"
                    />
                  )}

                {/* Show status indicators for non-joinable states */}
                {appointment.tele_session_status !== 'started' && (
                  <div className="tele-status-note">
                    {appointment.tele_session_status === 'ended' ? (
                      <p>⏱️ This consultation has ended</p>
                    ) : (
                      <p>⏳ Waiting for the consultation to start...</p>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="detail-section">
              <h3 className="section-title">Read-only View</h3>
              <p className="read-only-note">
                This appointment cannot be edited from this view. To reschedule or
                cancel, please contact your healthcare provider.
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
