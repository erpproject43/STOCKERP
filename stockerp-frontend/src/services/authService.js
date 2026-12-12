import apiClient from "./apiClient.js";

export const authService = {
  async login(credentials) {
    const { data } = await apiClient.post("/auth/login", credentials);
    return data;
  },
  async register(values) {
    const { data } = await apiClient.post("/auth/register", values);
    return data;
  },
  async requestPasswordReset(email) {
    const { data } = await apiClient.post("/auth/forgot-password", { email });
    return data;
  },
  async verifyEmail(email, code) {
    const { data } = await apiClient.post("/auth/verify-email", { email, code });
    return data;
  },
};
