import { authManager } from "./auth";
import { showNotification } from "./utils";

interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  status: number;
}

class ApiClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "";
  }

  // Make authenticated API request with automatic token handling
  async request<T = any>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      // Get valid token (refresh if needed)
      const token = await authManager.getValidToken();
      
      if (!token) {
        // AuthManager will handle the logout and show notification
        return { error: "Authentication required", status: 401 };
      }

      // Prepare headers
      const headers: HeadersInit = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      };

      // Make request
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers,
      });

      // Handle authentication errors
      if (response.status === 401 || response.status === 403) {
        // Try to refresh token once more before giving up
        const refreshedToken = await authManager.refreshToken();
        if (refreshedToken) {
          // Retry the request with the new token
          const retryHeaders: HeadersInit = {
            "Content-Type": "application/json",
            Authorization: `Bearer ${refreshedToken}`,
            ...options.headers,
          };

          const retryResponse = await fetch(`${this.baseUrl}${endpoint}`, {
            ...options,
            headers: retryHeaders,
          });

          if (retryResponse.status === 401 || retryResponse.status === 403) {
            // Final authentication failure
            authManager.logout();
            return { error: "Authentication failed", status: retryResponse.status };
          }

          // Parse retry response
          const retryData = await retryResponse.json();

          if (!retryResponse.ok) {
            return { 
              error: retryData.error || `HTTP error! status: ${retryResponse.status}`, 
              status: retryResponse.status 
            };
          }

          return { data: retryData, status: retryResponse.status };
        } else {
          // Refresh failed, logout
          authManager.logout();
          return { error: "Authentication failed", status: response.status };
        }
      }

      // Parse response
      const data = await response.json();

      if (!response.ok) {
        // Handle specific error cases
        if (response.status === 429) {
          showNotification(
            "Rate Limit Exceeded", 
            "Too many requests. Please try again later.", 
            "warning"
          );
        } else if (response.status >= 500) {
          showNotification(
            "Server Error", 
            "A server error occurred. Please try again later.", 
            "error"
          );
        }
        
        return { 
          error: data.error || `HTTP error! status: ${response.status}`, 
          status: response.status 
        };
      }

      return { data, status: response.status };
    } catch (error) {
      console.error("API request failed:", error);
      
      // Show network error notification
      showNotification(
        "Network Error", 
        "Failed to connect to the server. Please check your internet connection.", 
        "error"
      );
      
      return { 
        error: error instanceof Error ? error.message : "Network error", 
        status: 500 
      };
    }
  }

  // GET request
  async get<T = any>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: "GET" });
  }

  // POST request
  async post<T = any>(endpoint: string, body: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: "POST",
      body: JSON.stringify(body),
    });
  }

  // PUT request
  async put<T = any>(endpoint: string, body: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: "PUT",
      body: JSON.stringify(body),
    });
  }

  // DELETE request
  async delete<T = any>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: "DELETE" });
  }
}

export const apiClient = new ApiClient(); 