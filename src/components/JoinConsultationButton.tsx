import React, { useState } from 'react';
import { appointmentsApi } from '../api/appointments';
import '../styles/join-consultation-button.css';

interface JoinConsultationButtonProps {
  appointmentId: number;
  disabled?: boolean;
  className?: string;
}

export const JoinConsultationButton: React.FC<JoinConsultationButtonProps> = ({
  appointmentId,
  disabled = false,
  className = '',
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  const handleConfirmJoin = async () => {
    setShowConfirmDialog(false);
    setIsLoading(true);
    setError(null);

    try {
      // Call backend to get join URL with password
      const response = await appointmentsApi.joinTeleConsultation(appointmentId);

      // Verify join_url is available
      if (!response.join_url) {
        throw new Error('Failed to get consultation meeting URL');
      }

      // Open Zoom meeting in a new tab with security parameters
      // noopener: Prevents the new page from accessing the window object
      // noreferrer: Prevents sending referrer information
      window.open(response.join_url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : 'Failed to join consultation. Please try again.';
      setError(errorMessage);
      console.error('Error joining consultation:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoinConsultation = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setShowConfirmDialog(true);
  };

  return (
    <div className={`join-consultation-button-wrapper ${className}`}>
      <button
        onClick={handleJoinConsultation}
        disabled={disabled || isLoading}
        className={`join-consultation-btn ${isLoading ? 'loading' : ''} ${
          disabled ? 'disabled' : ''
        }`}
        title={
          disabled
            ? 'Consultation is not available at this time'
            : 'Click to join the consultation'
        }
      >
        {isLoading ? (
          <>
            <span className="spinner-small"></span>
            <span>Joining...</span>
          </>
        ) : (
          <>
            <span className="join-icon">📞</span>
            <span>Join Consultation</span>
          </>
        )}
      </button>

      {error && <div className="join-error-message">{error}</div>}

      {/* Confirmation Dialog */}
      {showConfirmDialog && (
        <div className="modal-overlay" onClick={() => setShowConfirmDialog(false)}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Join Consultation?</h2>
              <button
                className="modal-close-btn"
                onClick={() => setShowConfirmDialog(false)}
                aria-label="Close dialog"
              >
                ✕
              </button>
            </div>
            <div className="modal-body">
              <p>You are about to join the tele-consultation. Please ensure:</p>
              <ul>
                <li>Your camera and microphone are working properly</li>
                <li>You have a stable internet connection</li>
                <li>You are in a private, quiet location</li>
                <li>You have sufficient lighting</li>
              </ul>
            </div>
            <div className="modal-footer">
              <button
                className="modal-btn modal-btn-secondary"
                onClick={() => setShowConfirmDialog(false)}
              >
                Cancel
              </button>
              <button
                className="modal-btn modal-btn-primary"
                onClick={handleConfirmJoin}
                disabled={isLoading}
              >
                {isLoading ? 'Joining...' : 'Join Now'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
