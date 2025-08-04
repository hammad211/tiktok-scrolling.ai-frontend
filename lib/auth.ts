import { jwtDecode } from "jwt-decode";
import { showNotification } from "./utils";

interface DecodedToken {
  exp: number;
  user_id: number;
  email: string;
}

export class AuthManager {
  private static instance: AuthManager;
  private refreshPromise: Promise<string | null> | null = null;
  private isRefreshing = false;
  private failedRefreshAttempts = 0;
  private readonly MAX_REFRESH_ATTEMPTS = 3;

  private constructor() {}

  static getInstance(): AuthManager {
    if (!AuthManager.instance) {
      AuthManager.instance = new AuthManager();
    }
    return AuthManager.instance;
  }

  // Check if token is valid
  isTokenValid(token: string): boolean {
    try {
      const decoded = jwtDecode<DecodedToken>(token);
      const currentTime = Date.now() / 1000;
      return decoded.exp > currentTime;
    } catch {
      return false;
    }
  }

  // Get token expiration time
  getTokenExpiration(token: string): number | null {
    try {
      const decoded = jwtDecode<DecodedToken>(token);
      return decoded.exp;
    } catch {
      return null;
    }
  }

  // Check if token will expire soon (within 5 minutes)
  isTokenExpiringSoon(token: string): boolean {
    try {
      const decoded = jwtDecode<DecodedToken>(token);
      const currentTime = Date.now() / 1000;
      const fiveMinutes = 5 * 60;
      return decoded.exp - currentTime < fiveMinutes;
    } catch {
      return true;
    }
  }

  // Refresh token with enhanced error handling
  async refreshToken(): Promise<string | null> {
    // Prevent multiple simultaneous refresh attempts
    if (this.isRefreshing) {
      return this.refreshPromise;
    }

    this.isRefreshing = true;
    this.refreshPromise = this.performTokenRefresh();
    const result = await this.refreshPromise;
    this.isRefreshing = false;
    this.refreshPromise = null;
    return result;
  }

  private async performTokenRefresh(): Promise<string | null> {
    try {
      const currentToken = localStorage.getItem("jwtToken");
      if (!currentToken) {
        this.handleAuthFailure("No token found");
        return null;
      }

      const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
      if (!baseUrl) {
        this.handleAuthFailure("Backend URL not configured");
        return null;
      }

      const response = await fetch(`${baseUrl}/refresh-token/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          refresh: currentToken,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Token refresh failed with status ${response.status}`);
      }

      const data = await response.json();
      const newToken = data.access || data.refresh;
      
      if (newToken) {
        localStorage.setItem("jwtToken", newToken);
        this.failedRefreshAttempts = 0; // Reset failed attempts on success
        return newToken;
      }

      throw new Error("No new token received from refresh endpoint");
    } catch (error) {
      console.error("Token refresh failed:", error);
      this.failedRefreshAttempts++;
      
      if (this.failedRefreshAttempts >= this.MAX_REFRESH_ATTEMPTS) {
        this.handleAuthFailure("Authentication failed after multiple attempts. Please log in again.");
      } else {
        // Show warning but don't logout yet
        showNotification(
          "Authentication Warning", 
          "Token refresh failed. You may need to log in again soon.", 
          "warning"
        );
      }
      
      return null;
    }
  }

  // Handle authentication failure with proper cleanup and user notification
  private handleAuthFailure(message: string): void {
    console.error("Authentication failure:", message);
    
    // Show error notification
    showNotification(
      "Authentication Error", 
      message, 
      "error"
    );
    
    // Clear all auth data and redirect
    this.logout();
  }

  // Get valid token (refresh if needed) with enhanced error handling
  async getValidToken(): Promise<string | null> {
    try {
      const token = localStorage.getItem("jwtToken");
      
      if (!token) {
        this.handleAuthFailure("No authentication token found");
        return null;
      }

      if (this.isTokenValid(token)) {
        // If token is expiring soon, refresh it
        if (this.isTokenExpiringSoon(token)) {
          return this.refreshToken();
        }
        return token;
      }

      // Token is expired, try to refresh
      return this.refreshToken();
    } catch (error) {
      console.error("Error getting valid token:", error);
      this.handleAuthFailure("Failed to validate authentication token");
      return null;
    }
  }

  // Enhanced logout with proper cleanup
  logout(): void {
    // Clear all authentication data
    localStorage.removeItem("jwtToken");
    localStorage.removeItem("user");
    localStorage.removeItem("tiktok_access_token");
    localStorage.removeItem("tiktok_account");
    localStorage.removeItem("tiktok_code");
    localStorage.removeItem("selectedImageId");
    
    // Reset internal state
    this.failedRefreshAttempts = 0;
    this.isRefreshing = false;
    this.refreshPromise = null;
    
    // Redirect to home page
    if (typeof window !== "undefined") {
      window.location.href = "/";
    }
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    const token = localStorage.getItem("jwtToken");
    return token ? this.isTokenValid(token) : false;
  }

  // Get current token (for backward compatibility)
  getCurrentToken(): string | null {
    return localStorage.getItem("jwtToken");
  }
}

export const authManager = AuthManager.getInstance(); 