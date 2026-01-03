import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi, type SignupWithPasswordRequest, type SignupWithOTPRequest, type OTPVerifyRequest, type LoginWithOTPRequest, type LoginOTPVerifyRequest } from '../api/auth';

export interface User {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, phone: string, password: string) => Promise<void>;
  loginWithOTP: {
    sendOTP: (data: LoginWithOTPRequest) => Promise<string>;  // Returns OTP code
    verifyOTP: (data: LoginOTPVerifyRequest) => Promise<void>;
  };
  signupWithPassword: (data: SignupWithPasswordRequest) => Promise<void>;
  signupWithOTP: {
    sendOTP: (data: SignupWithOTPRequest) => Promise<string>;  // Returns OTP code
    verifyOTP: (data: OTPVerifyRequest) => Promise<void>;
  };
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize auth state from localStorage
  useEffect(() => {
    const storedToken = localStorage.getItem('access_token');
    const storedUser = localStorage.getItem('user');

    if (storedToken) {
      setToken(storedToken);
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch (error) {
          console.error('Failed to parse stored user', error);
          localStorage.removeItem('user');
        }
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, phone: string, password: string) => {
    try {
      const credentials = {
        ...(email ? { email } : {}),
        ...(phone ? { phone } : {}),
        password,
      };
      const response = await authApi.login(credentials);
      const { access_token, user: responseUser } = response;

      setToken(access_token);
      localStorage.setItem('access_token', access_token);

      if (responseUser) {
        setUser(responseUser);
        localStorage.setItem('user', JSON.stringify(responseUser));
      }
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  };

  const signupWithPassword = async (data: SignupWithPasswordRequest) => {
    try {
      const response = await authApi.signupWithPassword(data);
      const { access_token, user: responseUser } = response;

      setToken(access_token);
      localStorage.setItem('access_token', access_token);

      if (responseUser) {
        setUser(responseUser);
        localStorage.setItem('user', JSON.stringify(responseUser));
      }
    } catch (error) {
      console.error('Password signup failed:', error);
      throw error;
    }
  };

  const sendOTP = async (data: SignupWithOTPRequest) => {
    try {
      const response = await authApi.sendOTP(data);
      console.log('OTP sent successfully:', response);
      // Return OTP code for display (development only)
      return response.otp_code;
    } catch (error) {
      console.error('Send OTP failed:', error);
      throw error;
    }
  };

  const verifyOTP = async (data: OTPVerifyRequest) => {
    try {
      const response = await authApi.verifyOTP(data);
      const { access_token, user: responseUser } = response;

      setToken(access_token);
      localStorage.setItem('access_token', access_token);

      if (responseUser) {
        setUser(responseUser);
        localStorage.setItem('user', JSON.stringify(responseUser));
      }
    } catch (error) {
      console.error('OTP verification failed:', error);
      throw error;
    }
  };

  const sendLoginOTP = async (data: LoginWithOTPRequest) => {
    try {
      const response = await authApi.sendLoginOTP(data);
      console.log('Login OTP sent successfully:', response);
      return response.otp_code;
    } catch (error) {
      console.error('Send login OTP failed:', error);
      throw error;
    }
  };

  const verifyLoginOTP = async (data: LoginOTPVerifyRequest) => {
    try {
      const response = await authApi.verifyLoginOTP(data);
      const { access_token, user: responseUser } = response;

      setToken(access_token);
      localStorage.setItem('access_token', access_token);

      if (responseUser) {
        setUser(responseUser);
        localStorage.setItem('user', JSON.stringify(responseUser));
      }
    } catch (error) {
      console.error('Login OTP verification failed:', error);
      throw error;
    }
  };

  const logout = () => {
    authApi.logout();
    setUser(null);
    setToken(null);
  };

  const value: AuthContextType = {
    user,
    token,
    isAuthenticated: !!token,
    isLoading,
    login,
    loginWithOTP: {
      sendOTP: sendLoginOTP,
      verifyOTP: verifyLoginOTP,
    },
    signupWithPassword,
    signupWithOTP: {
      sendOTP,
      verifyOTP,
    },
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
