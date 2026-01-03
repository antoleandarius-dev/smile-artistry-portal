import apiClient from './client';

export interface Appointment {
  id: number;
  patient_id: number;
  doctor_id: number;
  doctor_name: string;
  appointment_type: 'in_person' | 'tele';
  status: 'scheduled' | 'completed' | 'cancelled' | 'no_show';
  scheduled_at: string;
  duration_minutes: number;
  branch_id?: number;
  branch_name?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface AppointmentsListResponse {
  data: Appointment[];
  total: number;
  page: number;
  page_size: number;
}

export interface AppointmentDetailResponse extends Appointment {}

export const appointmentsApi = {
  // Get patient's appointments
  getMyAppointments: async (
    page: number = 1,
    pageSize: number = 20,
    status?: string
  ): Promise<AppointmentsListResponse> => {
    try {
      const params = new URLSearchParams();
      params.append('page', page.toString());
      params.append('page_size', pageSize.toString());
      if (status) {
        params.append('status', status);
      }

      const response = await apiClient.get<AppointmentsListResponse>(
        `/patients/appointments?${params.toString()}`
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching appointments:', error);
      throw error;
    }
  },

  // Get single appointment detail
  getAppointmentDetail: async (appointmentId: number): Promise<AppointmentDetailResponse> => {
    try {
      const response = await apiClient.get<AppointmentDetailResponse>(
        `/patients/appointments/${appointmentId}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching appointment ${appointmentId}:`, error);
      throw error;
    }
  },
};
