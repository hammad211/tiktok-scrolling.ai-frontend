import { authManager } from "./auth";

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
        authManager.logout();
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
        authManager.logout();
        return { error: "Authentication failed", status: response.status };
      }

      // Parse response
      const data = await response.json();

      if (!response.ok) {
        return { 
          error: data.error || `HTTP error! status: ${response.status}`, 
          status: response.status 
        };
      }

      return { data, status: response.status };
    } catch (error) {
      console.error("API request failed:", error);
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