import axios from "axios";
import { API_BASE_URL } from "../config/appConfig.js";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      "The request could not be completed.";
    return Promise.reject(new Error(message, { cause: error }));
  },
);

export default apiClient;
