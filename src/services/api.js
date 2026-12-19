async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const err = new Error(data?.error || `Request failed (${response.status})`);
    err.status = response.status;
    throw err;
  }

  return data;
}

export const api = {
  async login({ email, password, rememberMe }) {
    return requestJson('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, rememberMe }),
    });
  },

  async logout() {
    return requestJson('/api/auth/logout', { method: 'POST' });
  },

  async getSession() {
    return requestJson('/api/auth/session');
  },

  async getDashboardData() {
    return requestJson('/api/dashboard');
  },

  async getProfile() {
    const data = await requestJson('/api/profile');
    return data.user;
  },

  async updateProfile(updatedFields) {
    const data = await requestJson('/api/profile', {
      method: 'PATCH',
      body: JSON.stringify(updatedFields),
    });
    return data.user;
  },

  async getBookings() {
    const data = await requestJson('/api/bookings');
    return data.bookings;
  },

  async getInvoices() {
    const data = await requestJson('/api/invoices');
    return data.invoices;
  },

  async getSupportTickets() {
    const data = await requestJson('/api/support');
    return data.tickets;
  },

  async createSupportTicket(ticket) {
    const data = await requestJson('/api/support', {
      method: 'POST',
      body: JSON.stringify(ticket),
    });
    return data.ticket;
  },
};
