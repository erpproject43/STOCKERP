import axios from "axios";
import { API_BASE_URL } from "../config/appConfig.js";
import { readSession, saveSession } from "./session.js";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.request.use((config) => {
  const token = readSession()?.accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// un refresh token ne sert qu'une fois : un seul refresh à la fois
let refreshing = null;
function refreshSession() {
  refreshing ??= axios
    .post(`${API_BASE_URL}/auth/refresh`, { refreshToken: readSession()?.refreshToken })
    .then(({ data }) => saveSession(data))
    .catch((error) => {
      if (error.response) saveSession(null); // session refusée par le serveur
      throw error;
    })
    .finally(() => { refreshing = null; });
  return refreshing;
}

const PUBLIC = ["/auth/login", "/auth/forgot-password", "/auth/reset-password", "/auth/invitations/accept"];
const toError = async (error) => {
  let body = error.response?.data;
  if (typeof Blob !== "undefined" && body instanceof Blob) {
    const text = await body.text();
    try {
      body = JSON.parse(text);
    } catch {
      body = { message: text };
    }
  }
  const details = Array.isArray(body?.details) ? body.details.join("; ") : body?.details;
  const message = [body?.message, details].filter(Boolean).join(": ")
    || body?.error?.message
    || error.message
    || "The request could not be completed.";
  return new Error(message, { cause: error });
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { config, response } = error;
    const isPublic = PUBLIC.some((path) => config?.url?.startsWith(path));
    if (response?.status === 401 && !isPublic && !config._retried && readSession()) {
      config._retried = true;
      try {
        await refreshSession();
      } catch {
        return Promise.reject(await toError(error));
      }
      return apiClient(config);
    }
    return Promise.reject(await toError(error));
  },
);

export default apiClient;
