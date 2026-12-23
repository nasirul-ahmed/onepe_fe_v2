import axios, { AxiosError } from "axios";
import config from "@/config/config.json";
import Cookies from "js-cookie";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

const httpClient = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // Sends refresh token cookie
});

let isRefreshing = false;
// Set once the server rejected the refresh (session gone). Later 401s fail fast instead of each starting another
// refresh (React Query retries would otherwise hit /auth/refresh ~10 times) until the redirect to /login lands.
let sessionRejected = false;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let failedQueue: any[] = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Request Interceptor: Add token to every request
httpClient.interceptors.request.use(
  (config) => {
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("accessToken")
        : null;

    if (token) {
      // A rejected session removes the stored token, so a token here means a fresh login: refreshing may resume.
      sessionRejected = false;
      config.headers.Authorization = `Bearer ${token}`;
      console.log("Token added to request:", config.url);
    } else {
      console.warn("No token found for request:", config.url);
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response Interceptor: Handle 401 and refresh token
httpClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // 1. Check if the error is 401
    // 2. Ensure it's not a retry (avoids infinite loops)
    // 3. Ensure we aren't already trying to call the refresh endpoint itself
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url.includes("/auth/refresh")
    ) {
      if (sessionRejected) return Promise.reject(error);

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return httpClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // The httpOnly refresh cookie (userId.sessionId) is all the backend needs (M7).
        const response = await axios.post(
          `${BASE_URL}/auth/refresh`,
          {},
          { withCredentials: true },
        );

        const { access_token } = response.data;

        if (typeof window !== "undefined") {
          localStorage.setItem("accessToken", access_token);
        }

        originalRequest.headers.Authorization = `Bearer ${access_token}`;
        processQueue(null, access_token);

        return httpClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);

        // Log out only when the server rejected the session (401). A network error or 5xx during refresh
        // must not throw the user out; the next request retries. (This used to be `||`, true for any error.)
        if (
          typeof window !== "undefined" &&
          (refreshError as AxiosError)?.response?.status === 401
        ) {
          sessionRejected = true;
          Cookies.remove("authToken");
          localStorage.removeItem("accessToken");

          const isPublicPage = config.publicRoutes.includes(
            window.location.pathname,
          );

          if (!isPublicPage) {
            window.location.href = "/login";
          }
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

export default httpClient;
