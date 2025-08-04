import { authManager } from "./auth";
import { tiktokAuthManager } from "./tiktokAuth";
import { showNotification } from "./utils";

/**
 * Get a valid authentication token with automatic refresh
 * This function replaces direct localStorage.getItem("jwtToken") calls
 */
export const getAuthToken = async (): Promise<string | null> => {
  try {
    return await authManager.getValidToken();
  } catch (error) {
    console.error("Failed to get auth token:", error);
    return null;
  }
};

/**
 * Make an authenticated fetch request with automatic token refresh
 * This function replaces manual fetch calls with token handling
 */
export const authenticatedFetch = async (
  url: string,
  options: RequestInit = {}
): Promise<Response> => {
  try {
    const token = await getAuthToken();
    
    if (!token) {
      throw new Error("Authentication required");
    }

    const headers: HeadersInit = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    };

    const response = await fetch(url, {
      ...options,
      headers,
    });

    // Handle authentication errors
    if (response.status === 401 || response.status === 403) {
      // Try to refresh token and retry once
      const refreshedToken = await authManager.refreshToken();
      if (refreshedToken) {
        const retryHeaders: HeadersInit = {
          "Content-Type": "application/json",
          Authorization: `Bearer ${refreshedToken}`,
          ...options.headers,
        };

        const retryResponse = await fetch(url, {
          ...options,
          headers: retryHeaders,
        });

        if (retryResponse.status === 401 || retryResponse.status === 403) {
          // Final authentication failure
          authManager.logout();
          throw new Error("Authentication failed");
        }

        return retryResponse;
      } else {
        // Refresh failed
        authManager.logout();
        throw new Error("Authentication failed");
      }
    }

    return response;
  } catch (error) {
    console.error("Authenticated fetch failed:", error);
    throw error;
  }
};

/**
 * Get user data from localStorage with safety check
 */
export const getUserFromStorage = () => {
  if (typeof window !== "undefined") {
    try {
      return JSON.parse(localStorage.getItem("user") || "{}");
    } catch (error) {
      console.error("Failed to parse user data:", error);
      return {};
    }
  }
  return {};
};

/**
 * Check if user is authenticated
 */
export const isUserAuthenticated = (): boolean => {
  return authManager.isAuthenticated();
};

/**
 * Logout user with proper cleanup
 */
export const logoutUser = (): void => {
  authManager.logout();
};

// TikTok Authentication Utilities

/**
 * Get a valid TikTok access token with automatic refresh
 * This function handles both legacy localStorage tokens and account-specific tokens
 */
export const getTikTokToken = async (accountId?: string): Promise<string | null> => {
  try {
    return await tiktokAuthManager.getValidTikTokToken(accountId);
  } catch (error) {
    console.error("Failed to get TikTok token:", error);
    return null;
  }
};

/**
 * Make an authenticated TikTok API request with automatic token refresh
 * This function replaces manual TikTok API calls with token handling
 */
export const authenticatedTikTokRequest = async (
  url: string,
  options: RequestInit = {},
  accountId?: string
): Promise<Response> => {
  try {
    return await tiktokAuthManager.makeTikTokRequest(url, options, accountId);
  } catch (error) {
    console.error("TikTok authenticated request failed:", error);
    throw error;
  }
};

/**
 * Get TikTok user info with automatic token refresh
 */
export const getTikTokUserInfo = async (accountId?: string) => {
  try {
    return await tiktokAuthManager.getTikTokUserInfo(accountId);
  } catch (error) {
    console.error("Failed to get TikTok user info:", error);
    return null;
  }
};

/**
 * Check if TikTok is connected
 */
export const isTikTokConnected = (): boolean => {
  return tiktokAuthManager.isTikTokConnected();
};

/**
 * Clear TikTok tokens and disconnect
 */
export const disconnectTikTok = (): void => {
  tiktokAuthManager.clearTikTokTokens();
  showNotification("TikTok Disconnected", "Your TikTok account has been disconnected.", "warning");
};

/**
 * Refresh TikTok token manually (useful for testing)
 */
export const refreshTikTokToken = async (accountId?: string): Promise<string | null> => {
  try {
    return await tiktokAuthManager.refreshTikTokToken(accountId);
  } catch (error) {
    console.error("Failed to refresh TikTok token:", error);
    return null;
  }
}; 