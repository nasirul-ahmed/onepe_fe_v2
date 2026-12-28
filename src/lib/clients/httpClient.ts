import axios, { InternalAxiosRequestConfig } from "axios";
import config from "@/config/config.json";
import {
  clientHeaders,
  getAccessToken,
  refreshSession,
  SessionEndedError,
} from "@/lib/auth/session";
import { loginPath } from "@/lib/links";
import { useAuthStore } from "@/store/auth-store";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

const httpClient = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // web: lets the API set the httpOnly refresh cookie on login
});

// Set once the server rejected the refresh (session gone). Later 401s fail fast instead of each starting another
// refresh (React Query retries would otherwise hit /auth/refresh ~10 times) until the redirect to /login lands.
let sessionRejected = false;

httpClient.interceptors.request.use(async (request) => {
  const token = getAccessToken();
  if (token) {
    // A token in memory means a live session (a fresh login clears a previous rejection).
    sessionRejected = false;
    request.headers.Authorization = `Bearer ${token}`;
  }
  // Native apps identify themselves on auth calls so the API returns the refresh token in the body.
  if (request.url?.startsWith("/auth/")) {
    Object.assign(request.headers, await clientHeaders());
  }
  return request;
});

/** Sends the user to /login once the server has said the session is over. */
function endSession() {
  sessionRejected = true;
  useAuthStore.getState().setAuthenticated(false);
  if (typeof window !== "undefined" && !config.publicRoutes.includes(window.location.pathname)) {
    window.location.href = loginPath(window.location.pathname + window.location.search);
  }
}

httpClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // Only a 401 on an ordinary request triggers a refresh; never retry twice or refresh the refresh call.
    if (error.response?.status !== 401 || original._retry || original.url?.includes("/auth/refresh")) {
      return Promise.reject(error);
    }
    if (sessionRejected) return Promise.reject(error);

    original._retry = true;
    try {
      // Shared: many requests failing at once start a single refresh.
      const token = await refreshSession();
      original.headers.Authorization = `Bearer ${token}`;
      return httpClient(original);
    } catch (refreshError) {
      // Log out only when the server rejected the session. A network error or 5xx keeps the user signed in.
      if (refreshError instanceof SessionEndedError) endSession();
      return Promise.reject(refreshError);
    }
  },
);

export default httpClient;
