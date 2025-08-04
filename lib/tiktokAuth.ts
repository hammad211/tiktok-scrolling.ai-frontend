import { showNotification } from "./utils";

interface TikTokTokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  open_id: string;
  scope: string;
  token_type: string;
}

interface TikTokUserInfo {
  open_id: string;
  union_id: string;
  avatar_url: string;
  display_name: string;
  username?: string;
  email?: string;
}

export class TikTokAuthManager {
  private static instance: TikTokAuthManager;
  private refreshPromise: Promise<TikTokTokenResponse | null> | null = null;
  private isRefreshing = false;
  private failedRefreshAttempts = 0;
  private readonly MAX_REFRESH_ATTEMPTS = 3;

  // TikTok API constants
  private readonly CLIENT_KEY = process.env.NEXT_PUBLIC_TIKTOK_CLIENT_KEY || "";
  private readonly CLIENT_SECRET = process.env.NEXT_PUBLIC_TIKTOK_CLIENT_SECRET || "";
  private readonly REDIRECT_URI = process.env.NEXT_PUBLIC_TIKTOK_REDIRECT_URI || "";

  private constructor() {}

  static getInstance(): TikTokAuthManager {
    if (!TikTokAuthManager.instance) {
      TikTokAuthManager.instance = new TikTokAuthManager();
    }
    return TikTokAuthManager.instance;
  }

  // Check if TikTok token is valid by making a test API call
  async isTokenValid(accessToken: string): Promise<boolean> {
    try {
      const response = await fetch(
        "https://open.tiktokapis.com/v2/user/info/?fields=open_id,union_id,avatar_url,display_name",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      return response.ok;
    } catch (error) {
      console.error("Error validating TikTok token:", error);
      return false;
    }
  }

  // Get TikTok access token with automatic refresh
  async getValidTikTokToken(accountId?: string): Promise<string | null> {
    try {
      let accessToken: string | null = null;

      if (accountId) {
        // Get token for specific account from backend
        accessToken = await this.getAccountAccessToken(accountId);
      } else {
        // Get token from localStorage (legacy support)
        accessToken = localStorage.getItem("tiktok_access_token");
      }

      if (!accessToken) {
        return null;
      }

      // Check if token is valid
      if (await this.isTokenValid(accessToken)) {
        return accessToken;
      }

      // Token is invalid, try to refresh
      const refreshedToken = await this.refreshTikTokToken(accountId);
      return refreshedToken;
    } catch (error) {
      console.error("Error getting valid TikTok token:", error);
      return null;
    }
  }

  // Refresh TikTok access token
  async refreshTikTokToken(accountId?: string): Promise<string | null> {
    // Prevent multiple simultaneous refresh attempts
    if (this.isRefreshing) {
      return this.refreshPromise?.then(result => result?.access_token || null) || null;
    }

    this.isRefreshing = true;
    this.refreshPromise = this.performTikTokTokenRefresh(accountId);
    const result = await this.refreshPromise;
    this.isRefreshing = false;
    this.refreshPromise = null;
    
    return result?.access_token || null;
  }

  private async performTikTokTokenRefresh(accountId?: string): Promise<TikTokTokenResponse | null> {
    try {
      // Get refresh token
      let refreshToken: string | null = null;

      if (accountId) {
        // Get refresh token for specific account from backend
        refreshToken = await this.getAccountRefreshToken(accountId);
      } else {
        // Get refresh token from localStorage (legacy support)
        refreshToken = localStorage.getItem("tiktok_refresh_token");
      }

      if (!refreshToken) {
        this.handleTikTokAuthFailure("No refresh token found");
        return null;
      }

      // Make refresh request to TikTok API
      const response = await fetch("https://open.tiktokapis.com/v2/oauth/token/", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "Cache-Control": "no-cache",
        },
        body: new URLSearchParams({
          client_key: this.CLIENT_KEY,
          client_secret: this.CLIENT_SECRET,
          grant_type: "refresh_token",
          refresh_token: refreshToken,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error_description || `TikTok token refresh failed with status ${response.status}`);
      }

      const data: TikTokTokenResponse = await response.json();
      
      if (data.access_token) {
        // Store new tokens
        if (accountId) {
          await this.updateAccountTokens(accountId, data.access_token, data.refresh_token);
        } else {
          // Legacy storage
          localStorage.setItem("tiktok_access_token", data.access_token);
          localStorage.setItem("tiktok_refresh_token", data.refresh_token);
        }

        this.failedRefreshAttempts = 0; // Reset failed attempts on success
        return data;
      }

      throw new Error("No new token received from TikTok refresh endpoint");
    } catch (error) {
      console.error("TikTok token refresh failed:", error);
      this.failedRefreshAttempts++;
      
      if (this.failedRefreshAttempts >= this.MAX_REFRESH_ATTEMPTS) {
        this.handleTikTokAuthFailure("TikTok authentication failed after multiple attempts. Please reconnect your TikTok account.");
      } else {
        // Show warning but don't disconnect yet
        showNotification(
          "TikTok Authentication Warning", 
          "TikTok token refresh failed. You may need to reconnect your TikTok account soon.", 
          "warning"
        );
      }
      
      return null;
    }
  }

  // Get account access token from backend
  private async getAccountAccessToken(accountId: string): Promise<string | null> {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
      const jwtToken = localStorage.getItem("jwtToken");
      const user = JSON.parse(localStorage.getItem("user") || "{}");

      if (!baseUrl || !jwtToken) {
        return null;
      }

      const response = await fetch(`${baseUrl}/get-account-access-token/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          email: user?.user?.email,
          account_id: accountId,
        }),
      });

      if (!response.ok) {
        return null;
      }

      const data = await response.json();
      return data.access_token || null;
    } catch (error) {
      console.error("Error getting account access token:", error);
      return null;
    }
  }

  // Get account refresh token from backend
  private async getAccountRefreshToken(accountId: string): Promise<string | null> {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
      const jwtToken = localStorage.getItem("jwtToken");
      const user = JSON.parse(localStorage.getItem("user") || "{}");

      if (!baseUrl || !jwtToken) {
        return null;
      }

      const response = await fetch(`${baseUrl}/get-account-refresh-token/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          email: user?.user?.email,
          account_id: accountId,
        }),
      });

      if (!response.ok) {
        return null;
      }

      const data = await response.json();
      return data.refresh_token || null;
    } catch (error) {
      console.error("Error getting account refresh token:", error);
      return null;
    }
  }

  // Update account tokens in backend
  private async updateAccountTokens(accountId: string, accessToken: string, refreshToken: string): Promise<void> {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
      const jwtToken = localStorage.getItem("jwtToken");
      const user = JSON.parse(localStorage.getItem("user") || "{}");

      if (!baseUrl || !jwtToken) {
        return;
      }

      await fetch(`${baseUrl}/update-account-tokens/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          email: user?.user?.email,
          account_id: accountId,
          access_token: accessToken,
          refresh_token: refreshToken,
        }),
      });
    } catch (error) {
      console.error("Error updating account tokens:", error);
    }
  }

  // Handle TikTok authentication failure
  private handleTikTokAuthFailure(message: string): void {
    console.error("TikTok authentication failure:", message);
    
    // Show error notification
    showNotification(
      "TikTok Authentication Error", 
      message, 
      "error"
    );
    
    // Clear TikTok tokens but don't logout the user completely
    this.clearTikTokTokens();
  }

  // Clear TikTok tokens
  clearTikTokTokens(): void {
    localStorage.removeItem("tiktok_access_token");
    localStorage.removeItem("tiktok_refresh_token");
    localStorage.removeItem("tiktok_account");
    localStorage.removeItem("tiktok_code");
    
    // Reset internal state
    this.failedRefreshAttempts = 0;
    this.isRefreshing = false;
    this.refreshPromise = null;
  }

  // Make authenticated TikTok API request with automatic token refresh
  async makeTikTokRequest(
    url: string,
    options: RequestInit = {},
    accountId?: string
  ): Promise<Response> {
    try {
      const accessToken = await this.getValidTikTokToken(accountId);
      
      if (!accessToken) {
        throw new Error("TikTok authentication required");
      }

      const headers: HeadersInit = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
        ...options.headers,
      };

      const response = await fetch(url, {
        ...options,
        headers,
      });

      // Handle authentication errors
      if (response.status === 401 || response.status === 403) {
        // Try to refresh token and retry once
        const refreshedToken = await this.refreshTikTokToken(accountId);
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
            this.clearTikTokTokens();
            throw new Error("TikTok authentication failed");
          }

          return retryResponse;
        } else {
          // Refresh failed
          this.clearTikTokTokens();
          throw new Error("TikTok authentication failed");
        }
      }

      return response;
    } catch (error) {
      console.error("TikTok API request failed:", error);
      throw error;
    }
  }

  // Get TikTok user info with automatic token refresh
  async getTikTokUserInfo(accountId?: string): Promise<TikTokUserInfo | null> {
    try {
      const response = await this.makeTikTokRequest(
        "https://open.tiktokapis.com/v2/user/info/?fields=open_id,union_id,avatar_url,display_name,username,email",
        { method: "GET" },
        accountId
      );

      if (!response.ok) {
        throw new Error("Failed to fetch TikTok user info");
      }

      const data = await response.json();
      return data.data?.user || null;
    } catch (error) {
      console.error("Error getting TikTok user info:", error);
      return null;
    }
  }

  // Check if TikTok is connected
  isTikTokConnected(): boolean {
    const accessToken = localStorage.getItem("tiktok_access_token");
    return !!accessToken;
  }
}

export const tiktokAuthManager = TikTokAuthManager.getInstance(); 