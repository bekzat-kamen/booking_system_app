import { clearSession, getSession, saveSession } from "./storage";

const API_BASE = (import.meta.env.VITE_API_URL || "/api/v1").replace(/\/$/, "");

class ApiError extends Error {
  constructor(message, status, payload) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
  }
}

async function parseResponse(response) {
  const text = await response.text();
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function buildUrl(path, query) {
  const url = new URL(`${API_BASE}${path}`, window.location.origin);
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    });
  }

  if (import.meta.env.VITE_API_URL) {
    return url.toString();
  }

  return `${url.pathname}${url.search}`;
}

async function refreshSession() {
  const session = getSession();
  if (!session?.refreshToken) {
    return null;
  }

  const response = await fetch(buildUrl("/auth/refresh"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      refresh_token: session.refreshToken
    })
  });

  const payload = await parseResponse(response);
  if (!response.ok) {
    clearSession();
    return null;
  }

  const updated = {
    user: payload.user,
    accessToken: payload.access_token,
    refreshToken: payload.refresh_token
  };
  saveSession(updated);
  return updated;
}

async function request(path, options = {}) {
  const {
    method = "GET",
    body,
    query,
    auth = false,
    retry = true,
    headers = {}
  } = options;

  const session = getSession();
  const response = await fetch(buildUrl(path, query), {
    method,
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(auth && session?.accessToken ? { Authorization: `Bearer ${session.accessToken}` } : {}),
      ...headers
    },
    body: body ? JSON.stringify(body) : undefined
  });

  const payload = await parseResponse(response);

  if (response.status === 401 && auth && retry && session?.refreshToken) {
    const updated = await refreshSession();
    if (updated) {
      return request(path, { ...options, retry: false });
    }
  }

  if (!response.ok) {
    const message =
      (payload && typeof payload === "object" && payload.error) ||
      response.statusText ||
      "Request failed";
    throw new ApiError(message, response.status, payload);
  }

  return payload;
}

export const api = {
  login: (body) => request("/auth/login", { method: "POST", body }),
  register: (body) => request("/auth/register", { method: "POST", body }),
  getProfile: () => request("/auth/profile", { auth: true }),
  updateProfile: (body) => request("/auth/profile", { method: "PUT", body, auth: true }),
  changePassword: (body) => request("/auth/change-password", { method: "POST", body, auth: true }),
  validateEmail: (email) => request("/auth/validate-email", { query: { email } }),

  getEvents: (query) => request("/events", { query }),
  getEventById: (id) => request(`/events/${id}`),
  getSeatMap: (id) => request(`/events/${id}/seats`),
  getOrganizerEvents: (query) => request("/events/organizer", { query, auth: true }),
  createEvent: (body) => request("/events", { method: "POST", body, auth: true }),
  updateEvent: (id, body) => request(`/events/${id}`, { method: "PUT", body, auth: true }),
  deleteEvent: (id) => request(`/events/${id}`, { method: "DELETE", auth: true }),
  publishEvent: (id) => request(`/events/${id}/publish`, { method: "POST", auth: true }),
  generateSeats: (id, body) => request(`/events/${id}/seats/generate`, { method: "POST", body, auth: true }),

  getMyBookings: (query) => request("/bookings", { query, auth: true }),
  getBooking: (id) => request(`/bookings/${id}`, { auth: true }),
  createBooking: (body) => request("/bookings", { method: "POST", body, auth: true }),
  cancelBooking: (id) => request(`/bookings/${id}/cancel`, { method: "POST", auth: true }),

  createPayment: (body) => request("/payments", { method: "POST", body, auth: true }),
  processPayment: (id) => request(`/payments/${id}/process`, { method: "POST", auth: true }),
  getPaymentByBooking: (bookingId) => request(`/payments/booking/${bookingId}`, { auth: true }),

  validatePromocode: (body) => request("/promocodes/validate", { method: "POST", body }),
  getPromocodes: (query) => request("/promocodes", { query, auth: true }),
  createPromocode: (body) => request("/promocodes", { method: "POST", body, auth: true }),
  updatePromocode: (id, body) => request(`/promocodes/${id}`, { method: "PUT", body, auth: true }),
  deactivatePromocode: (id) => request(`/promocodes/${id}/deactivate`, { method: "POST", auth: true }),
  deletePromocode: (id) => request(`/promocodes/${id}`, { method: "DELETE", auth: true }),

  getAdminDashboard: () => request("/admin/dashboard", { auth: true }),
  getAdminUsers: (query) => request("/admin/users", { query, auth: true }),
  getAdminUserStats: () => request("/admin/users/stats", { auth: true }),
  updateAdminUserRole: (id, role) =>
    request(`/admin/users/${id}/role`, { method: "PATCH", body: { role }, auth: true }),
  blockAdminUser: (id) => request(`/admin/users/${id}/block`, { method: "POST", auth: true }),
  unblockAdminUser: (id) => request(`/admin/users/${id}/unblock`, { method: "POST", auth: true }),

  getAdminEvents: (query) => request("/admin/events", { query, auth: true }),
  getAdminEventStats: () => request("/admin/events/stats", { auth: true }),
  updateAdminEvent: (id, body) => request(`/admin/events/${id}`, { method: "PUT", body, auth: true }),
  deleteAdminEvent: (id) => request(`/admin/events/${id}`, { method: "DELETE", auth: true }),
  publishAdminEvent: (id) => request(`/admin/events/${id}/publish`, { method: "POST", auth: true }),

  getAdminBookings: (query) => request("/admin/bookings", { query, auth: true }),
  getAdminBookingStats: () => request("/admin/bookings/stats", { auth: true }),
  cancelAdminBooking: (id, refund = false) =>
    request(`/admin/bookings/${id}/cancel`, { method: "POST", query: { refund }, auth: true }),
  refundAdminBooking: (id) => request(`/admin/bookings/${id}/refund`, { method: "POST", auth: true }),

  getAdminPromocodes: (query) => request("/admin/promocodes", { query, auth: true }),
  getAdminPromocodeStats: () => request("/admin/promocodes/stats", { auth: true }),
  updateAdminPromocode: (id, body) =>
    request(`/admin/promocodes/${id}`, { method: "PUT", body, auth: true }),
  deleteAdminPromocode: (id) => request(`/admin/promocodes/${id}`, { method: "DELETE", auth: true }),
  bulkDeactivateAdminPromocodes: (ids) =>
    request("/admin/promocodes/bulk-deactivate", { method: "POST", body: { ids }, auth: true })
};

export function extractCollection(payload, keys = []) {
  if (Array.isArray(payload)) {
    return payload;
  }

  for (const key of keys) {
    if (Array.isArray(payload?.[key])) {
      return payload[key];
    }
  }

  return [];
}

export function extractPagination(payload) {
  if (payload?.pagination && typeof payload.pagination === "object") {
    return payload.pagination;
  }

  if (payload?.meta && typeof payload.meta === "object") {
    return payload.meta;
  }

  return null;
}

export { API_BASE, ApiError };
