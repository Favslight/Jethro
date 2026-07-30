const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
    this.name = 'ApiError';
  }
}

// Helper to get tracker token from sessionStorage if cookies aren't stored
const getTrackerToken = (): string | null => {
  if (typeof window !== 'undefined') {
    return sessionStorage.getItem('tracker_token');
  }
  return null;
};

const getAdminToken = (): string | null => {
  if (typeof window !== 'undefined') {
    return sessionStorage.getItem('admin_token');
  }
  return null;
};

// Generic fetch wrapper
const request = async <T = any>(
  path: string,
  options: RequestInit = {}
): Promise<T> => {
  const url = `${API_URL}${path}`;

  const headers = new Headers(options.headers || {});
  const hasRequestBody = options.body !== undefined && options.body !== null;
  if (hasRequestBody && !headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  const isAdminRequest = path.startsWith('/api/admin') || path === '/api/auth/me' || path === '/api/auth/logout';
  const fallbackToken = isAdminRequest ? getAdminToken() : getTrackerToken();
  if (fallbackToken) {
    headers.set('Authorization', `Bearer ${fallbackToken}`);
  }

  const response = await fetch(url, {
    ...options,
    headers,
    credentials: 'include', // Crucial for HTTP-only JWT cookies
  });

  if (!response.ok) {
    let errorMessage = 'An error occurred during the API request.';
    try {
      const data = await response.json();
      errorMessage = data.error || errorMessage;
    } catch {
      // JSON parsing failed, use generic error
    }
    throw new ApiError(errorMessage, response.status);
  }

  return response.json();
};

export const api = {
  // Public
  getAvailability: () => request('/api/availability', { method: 'GET' }),
  getSocialLinks: () => request('/api/socials', { method: 'GET' }),
  
  createBooking: (data: {
    visitor_name: string;
    visitor_email: string;
    visitor_phone: string;
    visitor_organization?: string | null;
    category_id: number;
    preferred_date: string;
    preferred_time_slot: string;
    message?: string | null;
  }) => request('/api/appointments', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  sendTrackingOtp: (bookingId: string) => request('/api/appointments/send-otp', {
    method: 'POST',
    body: JSON.stringify({ bookingId }),
  }),

  verifyTrackingOtp: (bookingId: string, otpCode: string) => 
    request<{ success: boolean; token: string; appointment: any }>('/api/appointments/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ bookingId, otpCode }),
    }).then(res => {
      // Save token to session storage for API client header fallback
      if (typeof window !== 'undefined' && res.token) {
        sessionStorage.setItem('tracker_token', res.token);
        sessionStorage.setItem('active_booking_id', bookingId);
      }
      return res;
    }),

  getTrackingStatus: (bookingId: string) => request(`/api/appointments/track/${bookingId}`, {
    method: 'GET',
  }),

  // Admin Auth
  adminLogin: (data: any) => request<{ success: boolean; admin: any; token?: string }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(data),
  }).then(res => {
    if (typeof window !== 'undefined' && res.token) {
      sessionStorage.setItem('admin_token', res.token);
      sessionStorage.setItem('admin_session', 'active');
    }
    return res;
  }),

  adminLogout: () => request('/api/auth/logout', {
    method: 'POST',
  }).then(res => {
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('admin_session');
      sessionStorage.removeItem('admin_token');
    }
    return res;
  }),

  adminMe: () => request('/api/auth/me', { method: 'GET' }),

  // Admin Appointments Management
  getAdminAppointments: (filters: {
    status?: string;
    category?: string;
    date?: string;
    search?: string;
  } = {}) => {
    const params = new URLSearchParams();
    if (filters.status) params.append('status', filters.status);
    if (filters.category) params.append('category', filters.category);
    if (filters.date) params.append('date', filters.date);
    if (filters.search) params.append('search', filters.search);
    const queryString = params.toString();
    return request(`/api/admin/appointments${queryString ? `?${queryString}` : ''}`, {
      method: 'GET',
    });
  },

  getAdminAppointmentDetail: (id: string) => request(`/api/admin/appointments/${id}`, {
    method: 'GET',
  }),

  approveAppointment: (id: string) => request(`/api/admin/appointments/${id}/approve`, {
    method: 'PATCH',
  }),

  rejectAppointment: (id: string, reason: string) => request(`/api/admin/appointments/${id}/reject`, {
    method: 'PATCH',
    body: JSON.stringify({ reason }),
  }),

  rescheduleAppointment: (id: string, date: string, timeSlot: string) => 
    request(`/api/admin/appointments/${id}/reschedule`, {
      method: 'PATCH',
      body: JSON.stringify({ date, timeSlot }),
    }),

  markCompleted: (id: string) => request(`/api/admin/appointments/${id}/mark-completed`, {
    method: 'PATCH',
  }),

  markMissed: (id: string) => request(`/api/admin/appointments/${id}/mark-missed`, {
    method: 'PATCH',
  }),

  // Admin Block Availability
  blockDate: (date: string, reason?: string | null) => request('/api/admin/blocked-dates', {
    method: 'POST',
    body: JSON.stringify({ date, reason }),
  }),

  unblockDate: (id: number) => request(`/api/admin/blocked-dates/${id}`, {
    method: 'DELETE',
  }),

  blockTimeSlot: (date: string, timeSlot: string, reason?: string | null) => 
    request('/api/admin/blocked-time-slots', {
      method: 'POST',
      body: JSON.stringify({ date, timeSlot, reason }),
    }),

  unblockTimeSlot: (id: number) => request(`/api/admin/blocked-time-slots/${id}`, {
    method: 'DELETE',
  }),

  // Admin Dashboard
  getDashboardStats: () => request('/api/admin/dashboard/stats', { method: 'GET' }),
  
  getDashboardCalendar: (start: string, end: string) => 
    request(`/api/admin/dashboard/calendar?start=${start}&end=${end}`, {
      method: 'GET',
    }),

  getEmailLogs: () => request('/api/admin/dashboard/email-logs', { method: 'GET' }),

  getAuditLogs: () => request('/api/admin/dashboard/audit-logs', { method: 'GET' }),

  getAdminSocialLinks: () => request('/api/admin/socials', { method: 'GET' }),

  updateAdminSocialLinks: (links: Array<{ platform: string; url: string; is_active: boolean }>) =>
    request('/api/admin/socials', {
      method: 'PATCH',
      body: JSON.stringify({ links }),
    }),
};
export type { ApiError };
