import { useState, useEffect, useCallback } from "react";
import { authManager } from "@/lib/auth";
import { showNotification } from "@/lib/utils";

interface UseAuthReturn {
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  getValidToken: () => Promise<string | null>;
  logout: () => void;
}

export const useAuth = (): UseAuthReturn => {
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Initialize authentication state
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        setIsLoading(true);
        const validToken = await authManager.getValidToken();
        
        if (validToken) {
          setToken(validToken);
          setIsAuthenticated(true);
        } else {
          setToken(null);
          setIsAuthenticated(false);
        }
      } catch (error) {
        console.error("Auth initialization failed:", error);
        setToken(null);
        setIsAuthenticated(false);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  // Get valid token with automatic refresh
  const getValidToken = useCallback(async (): Promise<string | null> => {
    try {
      const validToken = await authManager.getValidToken();
      
      if (validToken) {
        setToken(validToken);
        setIsAuthenticated(true);
        return validToken;
      } else {
        setToken(null);
        setIsAuthenticated(false);
        return null;
      }
    } catch (error) {
      console.error("Failed to get valid token:", error);
      setToken(null);
      setIsAuthenticated(false);
      return null;
    }
  }, []);

  // Enhanced logout function
  const logout = useCallback(() => {
    try {
      authManager.logout();
      setToken(null);
      setIsAuthenticated(false);
    } catch (error) {
      console.error("Logout failed:", error);
      showNotification("Error", "Failed to logout properly", "error");
    }
  }, []);

  return {
    token,
    isLoading,
    isAuthenticated,
    getValidToken,
    logout,
  };
}; 