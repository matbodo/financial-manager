import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { toast } from "sonner";

const baseURL = import.meta.env.VITE_API_URL || "http://localhost:3000";

const api = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

interface RetryRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

interface RefreshResponse {
  token: string;
  refreshToken?: string;
}

interface QueueItem {
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}

let isRefreshing = false;
let isHandlingSessionExpired = false;
let failedQueue: QueueItem[] = [];

const getActiveStorage = (): Storage => {
  if (localStorage.getItem("token") || localStorage.getItem("refreshToken")) {
    return localStorage;
  }
  return sessionStorage;
};

const clearAuthStorage = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("user");
  sessionStorage.removeItem("token");
  sessionStorage.removeItem("refreshToken");
  sessionStorage.removeItem("user");
};

const handleSessionExpired = () => {
  clearAuthStorage();

  if (isHandlingSessionExpired) return;
  isHandlingSessionExpired = true;

  toast.error("Sua sessão expirou. Faça login novamente.", {
    id: "session-expired",
    duration: 3000,
  });

  setTimeout(() => {
    isHandlingSessionExpired = false;
    if (window.location.pathname !== "/login") {
      window.location.href = "/login";
    }
  }, 1500);
};

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else if (token) {
      resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token =
      localStorage.getItem("token") || sessionStorage.getItem("token");

    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error: AxiosError) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryRequestConfig | undefined;

    if (!originalRequest || error.response?.status !== 401) {
      return Promise.reject(error);
    }

    const requestUrl = originalRequest.url || "";
    const isAuthRoute =
      requestUrl.includes("/login") ||
      requestUrl.includes("/register") ||
      requestUrl.includes("/refresh-token") ||
      requestUrl.includes("/logout") ||
      requestUrl.includes("/forgot-password") ||
      requestUrl.includes("/reset-password");

    if (isAuthRoute || originalRequest._retry) {
      return Promise.reject(error);
    }

    const storage = getActiveStorage();
    const refreshToken = storage.getItem("refreshToken");

    if (!refreshToken) {
      handleSessionExpired();
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      })
        .then((newToken) => {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return api(originalRequest);
        })
        .catch((queueError) => Promise.reject(queueError));
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const { data } = await axios.post<RefreshResponse>(
        `${baseURL}/refresh-token`,
        { refreshToken },
      );

      storage.setItem("token", data.token);
      if (data.refreshToken) {
        storage.setItem("refreshToken", data.refreshToken);
      }

      api.defaults.headers.common.Authorization = `Bearer ${data.token}`;
      originalRequest.headers.Authorization = `Bearer ${data.token}`;

      processQueue(null, data.token);
      return api(originalRequest);
    } catch (refreshError) {
      processQueue(refreshError, null);

      handleSessionExpired();
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  },
);

export default api;
