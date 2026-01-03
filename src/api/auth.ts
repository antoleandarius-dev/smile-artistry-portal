import apiClient from './client';

export interface LoginRequest {
  email?: string;
  phone?: string;
  password: string;
}

export interface SignupWithPasswordRequest {
  email?: string;
  phone?: string;
  name: string;
  password: string;
}

export interface SignupWithOTPRequest {
  email?: string;
  phone?: string;
}

export interface OTPVerifyRequest {
  email?: string;
  phone?: string;
  otp_code: string;
  name: string;
}

export interface LoginWithOTPRequest {
  email?: string;
  phone?: string;
}

export interface LoginOTPVerifyRequest {
  email?: string;
  phone?: string;
  otp_code: string;
}

export interface PatientInfo {
  id: number;
  name: string;
  email?: string;
  phone?: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  patient?: PatientInfo;
}

export interface SignupResponse {
  access_token: string;
  token_type: string;
  patient?: PatientInfo;
  message: string;
}

export interface OTPSendResponse {
  message: string;
  identifier_type: string;
  expires_in_minutes: number;
  otp_code: string;  // Development only - will be removed in production
}

export interface OTPVerifyResponse {
  access_token: string;
  token_type: string;
  patient?: PatientInfo;
  message: string;
}

export const authApi = {
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>('/patients/auth/login', credentials);
    return response.data;
  },

  signupWithPassword: async (credentials: SignupWithPasswordRequest): Promise<SignupResponse> => {
    const response = await apiClient.post<SignupResponse>('/patients/auth/signup', credentials);
    return response.data;
  },

  sendOTP: async (request: SignupWithOTPRequest): Promise<OTPSendResponse> => {
    const response = await apiClient.post<OTPSendResponse>('/auth/signup/otp/send', request);
    return response.data;
  },

  verifyOTP: async (request: OTPVerifyRequest): Promise<OTPVerifyResponse> => {
    const response = await apiClient.post<OTPVerifyResponse>('/auth/signup/otp/verify', request);
    return response.data;
  },

  sendLoginOTP: async (request: LoginWithOTPRequest): Promise<OTPSendResponse> => {
    const response = await apiClient.post<OTPSendResponse>('/patients/auth/login/otp/send', request);
    return response.data;
  },

  verifyLoginOTP: async (request: LoginOTPVerifyRequest): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>('/patients/auth/login/otp/verify', request);
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
  },

  getCurrentUser: async () => {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },
};
