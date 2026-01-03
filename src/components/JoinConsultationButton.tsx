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

  const handleJoinConsultation = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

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
    </div>
  );
};
