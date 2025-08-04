import { jwtDecode } from "jwt-decode";

interface DecodedToken {
  exp: number;
  user_id: number;
  email: string;
}

export class AuthManager {
  private static instance: AuthManager;
  private refreshPromise: Promise<string | null> | null = null;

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

  // Refresh token
  async refreshToken(): Promise<string | null> {
    // Prevent multiple simultaneous refresh attempts
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    this.refreshPromise = this.performTokenRefresh();
    const result = await this.refreshPromise;
    this.refreshPromise = null;
    return result;
  }

  private async performTokenRefresh(): Promise<string | null> {
    try {
      const currentToken = localStorage.getItem("jwtToken");
      if (!currentToken) {
        return null;
      }

      const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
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
        throw new Error("Token refresh failed");
      }

      const data = await response.json();
      const newToken = data.access || data.refresh;
      
      if (newToken) {
        localStorage.setItem("jwtToken", newToken);
        return newToken;
      }

      return null;
    } catch (error) {
      console.error("Token refresh failed:", error);
      this.logout();
      return null;
    }
  }

  // Get valid token (refresh if needed)
  async getValidToken(): Promise<string | null> {
    const token = localStorage.getItem("jwtToken");
    
    if (!token) {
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
  }

  // Logout user
  logout(): void {
    localStorage.removeItem("jwtToken");
    localStorage.removeItem("user");
    localStorage.removeItem("tiktok_access_token");
    localStorage.removeItem("tiktok_account");
    localStorage.removeItem("tiktok_code");
    window.location.href = "/";
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    const token = localStorage.getItem("jwtToken");
    return token ? this.isTokenValid(token) : false;
  }
}

export const authManager = AuthManager.getInstance(); 