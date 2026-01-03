import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import '../styles/pages.css';

export const SignupPage: React.FC = () => {
  const navigate = useNavigate();
  const { signupWithPassword, signupWithOTP } = useAuth();

  const [signupMethod, setSignupMethod] = useState<'password' | 'otp'>('password');
  const [identifier, setIdentifier] = useState('');
  const [identifierType, setIdentifierType] = useState<'email' | 'phone'>('email');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // OTP flow state
  const [otpStep, setOtpStep] = useState<'request' | 'verify'>('request');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpExpiresIn, setOtpExpiresIn] = useState(0);
  const [displayedOTP, setDisplayedOTP] = useState<string | null>(null);  // Dev: display OTP on screen

  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSignupMethodChange = (method: 'password' | 'otp') => {
    setSignupMethod(method);
    setError('');
    setOtpStep('request');
    setOtpSent(false);
  };

  const handleIdentifierTypeChange = (type: 'email' | 'phone') => {
    setIdentifierType(type);
    setIdentifier('');
    setError('');
  };

  const handlePasswordSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }

    setIsLoading(true);
    try {
      await signupWithPassword({
        [identifierType]: identifier,
        name,
        password,
      });
      navigate('/');
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Signup failed. Please try again.';
      setError(errorMessage);
      console.error('Signup error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const otp = await signupWithOTP.sendOTP({
        [identifierType]: identifier,
      });
      setOtpSent(true);
      setOtpStep('verify');
      setOtpExpiresIn(10 * 60); // 10 minutes in seconds
      setDisplayedOTP(otp);  // Dev: show OTP on screen
      setError('');
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send OTP. Please try again.';
      setError(errorMessage);
      console.error('Send OTP error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await signupWithOTP.verifyOTP({
        [identifierType]: identifier,
        otp_code: otpCode,
        name,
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

        <form onSubmit={signupMethod === 'password' ? handlePasswordSignup : (otpStep === 'request' ? handleSendOTP : handleVerifyOTP)} className="login-form">
          {error && <div className="error-message">{error}</div>}

          {/* Signup method tabs */}
          <div className="login-method-tabs">
            <button
              type="button"
              className={`tab-button ${signupMethod === 'password' ? 'active' : ''}`}
              onClick={() => handleSignupMethodChange('password')}
              disabled={isLoading || otpSent}
            >
              Password
            </button>
            <button
              type="button"
              className={`tab-button ${signupMethod === 'otp' ? 'active' : ''}`}
              onClick={() => handleSignupMethodChange('otp')}
              disabled={isLoading}
            >
              OTP
            </button>
          </div>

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

          {/* Common fields */}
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

          {/* Password signup fields */}
          {signupMethod === 'password' && (
            <>
              <div className="form-group">
                <label htmlFor="name">Full Name</label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                  disabled={isLoading}
                />
              </div>

              <div className="form-group">
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  required
                  disabled={isLoading}
                />
              </div>

              <div className="form-group">
                <label htmlFor="confirmPassword">Confirm Password</label>
                <input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  required
                  disabled={isLoading}
                />
              </div>
            </>
          )}

          {/* OTP signup fields */}
          {signupMethod === 'otp' && (
            <>
              {otpStep === 'request' && (
                <button type="submit" className="btn-primary" disabled={isLoading || !identifier}>
                  {isLoading ? 'Sending OTP...' : 'Send OTP'}
                </button>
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
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="000000"
                      required
                      disabled={isLoading}
                      className="otp-input"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="otpName">Full Name</label>
                    <input
                      id="otpName"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      required
                      disabled={isLoading}
                    />
                  </div>

                  <button type="submit" className="btn-primary" disabled={isLoading || otpCode.length !== 6}>
                    {isLoading ? 'Verifying...' : 'Verify & Create Account'}
                  </button>

                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setOtpStep('request')}
                    disabled={isLoading}
                  >
                    Send OTP Again
                  </button>
                </>
              )}
            </>
          )}

          {/* Password signup submit button */}
          {signupMethod === 'password' && (
            <button type="submit" className="btn-primary" disabled={isLoading || !identifier || !name || !password}>
              {isLoading ? 'Creating Account...' : 'Create Account'}
            </button>
          )}
        </form>

        <div className="login-footer">
          <p>Already have an account? <Link to="/login" className="link">Sign in here</Link></p>
          <p className="disclaimer">This is a secure patient portal. Please do not share your credentials.</p>
        </div>
      </div>
    </div>
  );
};
