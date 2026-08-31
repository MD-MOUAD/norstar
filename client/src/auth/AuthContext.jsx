import { createContext, useEffect, useState } from "react";
import {
  getCurrentUser,
  refreshAccessToken,
  logout as logoutApi,
} from "../api/authApi";
import { clearAccessToken, setAccessToken } from "../auth/tokenManager";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    async function restoreSession() {
      try {
        const accessToken = await refreshAccessToken();
        setAccessToken(accessToken);

        const user = await getCurrentUser(accessToken);
        setUser(user);

        setIsAuthenticated(true);
      } catch {
        clearAccessToken();
        setIsAuthenticated(false);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }

    restoreSession();
  }, []);

  async function logout() {
    try {
      await logoutApi();
    } finally {
      // Always clear local authentication state
      clearAccessToken();
      setUser(null);
      setIsAuthenticated(false);
    }
  }

  return (
    <AuthContext.Provider
      value={{
        isLoading,
        isAuthenticated,
        user,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
