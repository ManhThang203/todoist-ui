import axios, { isAxiosError } from "axios";

import { getAccessToken, setAccessToken } from "@/lib/auth-token";

const baseURL = import.meta.env.VITE_API_URL ?? "/api";

export const apiClient = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
  timeout: 30_000,
});

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (config.data instanceof FormData) {
    delete config.headers["Content-Type"];
  }
  return config;
});

apiClient.interceptors.response.use(
  (res) => res,
  (err) => {
    if (import.meta.env.DEV) {
      console.warn("[api]", err?.message ?? err);
    }
    if (isAxiosError(err) && err.response?.status === 401) {
      setAccessToken(null);
      window.dispatchEvent(new CustomEvent("todoist:unauthorized"));
    }
    return Promise.reject(err);
  }
);
