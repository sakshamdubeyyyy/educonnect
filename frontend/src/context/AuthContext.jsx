import { createContext, useState, useEffect } from "react";
import { loginUser, logoutUser, getCurrentUser } from "../api/auth.api";
import {
  setAccessToken,
  clearAccessToken,
  refreshAccessToken,
} from "../api/axios";

import apolloClient from "../graphql/apolloClient";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const initializeAuth = async () => {
      try {
        await refreshAccessToken();

        const currentUser = await getCurrentUser();

        if (active) {
          setUser(currentUser);
        }
      } catch {
        if (active) {
          clearAccessToken();
          setUser(null);

          await apolloClient.clearStore();
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    const handleExpired = () => {
      clearAccessToken();
      setUser(null);

      apolloClient.clearStore().catch((error) => {
        console.error("Failed to clear Apollo cache:", error);
      });
    };

    window.addEventListener("auth:expired", handleExpired);

    initializeAuth();

    return () => {
      active = false;

      window.removeEventListener("auth:expired", handleExpired);
    };
  }, []);

  const login = async (credentials) => {
    const data = await loginUser(credentials);

    // Remove any cached data from a previous session
    await apolloClient.clearStore();

    setAccessToken(data.accessToken);
    setUser(data.user);

    return data.user;
  };

  const logout = async () => {
    try {
      await logoutUser();
    } finally {
      // Clear authentication state
      clearAccessToken();
      setUser(null);

      // Clear cached GraphQL data
      await apolloClient.clearStore();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === "ADMIN",
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
