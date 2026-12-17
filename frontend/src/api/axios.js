import axios from "axios";

const config = {
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
};

export const api = axios.create(config);

export const publicApi = axios.create(config);

let accessToken = null;
let refreshPromise = null;

// Get current access token
export const getAccessToken = () => {
  return accessToken;
};

// Set access token
export const setAccessToken = (token) => {
  accessToken = token;
};

// Clear access token
export const clearAccessToken = () => {
  accessToken = null;
};

// Refresh access token
export const refreshAccessToken = async () => {
  if (!refreshPromise) {
    refreshPromise = publicApi
      .post("/auth/refresh")
      .then((response) => {
        const token = response.data.data.accessToken;

        setAccessToken(token);

        return token;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
};

// Request interceptor
api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

// Response interceptor
api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      let token;

      try {
        token = await refreshAccessToken();
      } catch {
        clearAccessToken();

        window.dispatchEvent(new Event("auth:expired"));

        return Promise.reject(error);
      }

      originalRequest.headers.Authorization = `Bearer ${token}`;

      return api(originalRequest);
    }

    return Promise.reject(error);
  },
);