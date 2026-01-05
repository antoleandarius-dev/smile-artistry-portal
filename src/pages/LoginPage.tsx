import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import '../styles/pages.css';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, loginWithOTP } = useAuth();
  
  // Authentication method state
  const [authMethod, setAuthMethod] = useState<'password' | 'otp'>('password');
  
  // Common state
  const [identifier, setIdentifier] = useState('');
  const [identifierType, setIdentifierType] = useState<'email' | 'phone'>('email');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // Password login state
  const [password, setPassword] = useState('');
  
  // OTP login state
  const [otpStep, setOtpStep] = useState<'request' | 'verify'>('request');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [displayedOTP, setDisplayedOTP] = useState<string | null>(null);

  const handleAuthMethodChange = (method: 'password' | 'otp') => {
    setAuthMethod(method);
    setError('');
    // Preserve identifier - it's used by both password and OTP methods
    setPassword('');
    setOtpCode('');
    setOtpStep('request');
    setOtpSent(false);
    setDisplayedOTP(null);
  };

  const handleIdentifierTypeChange = (type: 'email' | 'phone') => {
    setIdentifierType(type);
    setIdentifier('');
    setError('');
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await login(
        identifierType === 'email' ? identifier : '',
        identifierType === 'phone' ? identifier : '',
        password
      );
      navigate('/');
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Login failed. Please check your credentials.';
      setError(errorMessage);
      console.error('Login error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendLoginOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const otp = await loginWithOTP.sendOTP({
        [identifierType]: identifier,
      });
      setOtpSent(true);
      setOtpStep('verify');
      setDisplayedOTP(otp);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send OTP. Please try again.';
      setError(errorMessage);
      console.error('Send OTP error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyLoginOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await loginWithOTP.verifyOTP({
        [identifierType]: identifier,
        otp_code: otpCode,
      });
      navigate('/');
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'OTP verification failed. Please try again.';
      setError(errorMessage);
      console.error('Verify OTP error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1 className="login-title">Smile Artistry</h1>
        <p className="login-subtitle">Patient Portal</p>

        <form onSubmit={authMethod === 'password' ? handlePasswordLogin : (otpStep === 'request' ? handleSendLoginOTP : handleVerifyLoginOTP)} className="login-form">
          {error && <div className="error-message">{error}</div>}

          {/* Identifier type tabs (email/phone) */}
          <div className="login-method-tabs">
            <button
              type="button"
              className={`tab-button ${identifierType === 'email' ? 'active' : ''}`}
              onClick={() => handleIdentifierTypeChange('email')}
              disabled={isLoading || otpSent}
            >
              Email
            </button>
            <button
              type="button"
              className={`tab-button ${identifierType === 'phone' ? 'active' : ''}`}
              onClick={() => handleIdentifierTypeChange('phone')}
              disabled={isLoading || otpSent}
            >
              Phone
            </button>
          </div>

          {/* Identifier input */}
          <div className="form-group">
            <label htmlFor="identifier">
              {identifierType === 'email' ? 'Email Address' : 'Phone Number'}
            </label>
            <input
              id="identifier"
              type={identifierType === 'email' ? 'email' : 'tel'}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={
                identifierType === 'email'
                  ? 'Enter your email address'
                  : 'Enter your phone number'
              }
              required
              disabled={isLoading || otpSent}
            />
          </div>

          {/* Password login fields */}
          {authMethod === 'password' && (
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                disabled={isLoading}
              />
            </div>
          )}

          {/* OTP login fields */}
          {authMethod === 'otp' && (
            <>
              {otpStep === 'request' && (
                <>
                  <button type="submit" className="btn-primary" disabled={isLoading || !identifier}>
                    {isLoading ? 'Sending OTP...' : 'Send OTP'}
                  </button>
                  <div className="auth-method-toggle">
                    <button type="button" onClick={() => handleAuthMethodChange('password')} disabled={isLoading}>Use Password</button>
                  </div>
                </>
              )}

              {otpStep === 'verify' && (
                <>
                  <div className="otp-info">
                    <p>We've sent a 6-digit code to your {identifierType}</p>
                  </div>

                  {displayedOTP && (
                    <div className="otp-display-box">
                      <p className="otp-display-label">Your OTP (for testing):</p>
                      <p className="otp-display-code">{displayedOTP}</p>
                    </div>
                  )}

                  <div className="form-group">
                    <label htmlFor="otpCode">Enter OTP Code</label>
                    <input
                      id="otpCode"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      autoComplete="off"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="000000"
                      required
                      disabled={isLoading}
                      className="otp-input"
                    />
                  </div>

                  <button type="submit" className="btn-primary" disabled={isLoading || otpCode.length !== 6}>
                    {isLoading ? 'Verifying...' : 'Verify & Login'}
                  </button>

                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setOtpStep('request')}
                    disabled={isLoading}
                  >
                    Send OTP Again
                  </button>

                  <div className="auth-method-toggle">
                    <button type="button" onClick={() => handleAuthMethodChange('password')} disabled={isLoading}>Use Password</button>
                  </div>
                </>
              )}
            </>
          )}

          {/* Password login submit button */}
          {authMethod === 'password' && (
            <>
              <button type="submit" className="btn-primary" disabled={isLoading || !identifier || !password}>
                {isLoading ? 'Signing in...' : 'Sign In'}
              </button>
              <div className="auth-method-toggle">
                <button type="button" onClick={() => handleAuthMethodChange('otp')} disabled={isLoading}>Use OTP</button>
              </div>
            </>
          )}
        </form>

        <div className="login-footer">
          <p>Don't have an account? <Link to="/signup" className="link">Sign up here</Link></p>
          <p className="disclaimer">This is a secure patient portal. Please do not share your credentials.</p>
        </div>
      </div>
    </div>
  );
};
