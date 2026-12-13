import apiClient from "./apiClient.js";

const data = (request) => request.then((response) => response.data);

export const authService = {
  login: (credentials) => data(apiClient.post("/auth/login", credentials)),
  logout: () => data(apiClient.post("/auth/logout")),
  requestPasswordReset: (email) => data(apiClient.post("/auth/forgot-password", { email })),
  resetPassword: (token, password) => data(apiClient.post("/auth/reset-password", { token, password })),
  checkInvitation: (token) => data(apiClient.get(`/auth/invitations/accept/${encodeURIComponent(token)}`)),
  acceptInvitation: (token, values) => data(apiClient.post(`/auth/invitations/accept/${encodeURIComponent(token)}`, values)),
  listInvitations: () => data(apiClient.get("/auth/invitations")),
  invite: (values) => data(apiClient.post("/auth/invitations", values)),
  resendInvitation: (id) => data(apiClient.post(`/auth/invitations/${id}/resend`)),
  revokeInvitation: (id) => data(apiClient.delete(`/auth/invitations/${id}`)),
};
