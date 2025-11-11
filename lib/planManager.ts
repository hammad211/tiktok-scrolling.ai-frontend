import { authManager } from "./auth";

interface Plan {
  id: string;
  avatars: number;
  campaigns: number;
  videos: number;
  end_date: string;
  payment_method: string;
  plan: number;
  plan_amount: string;
  plan_interval: string;
  plan_name: string;
  start_date: string;
  status: string;
  stripe_customer_id: string;
  stripe_price_id: string;
  stripe_subscription_id: string;
  user: number;
}

class PlanManager {
  private static instance: PlanManager;
  private planCache: Plan | null = null;
  private lastFetchTime: number = 0;
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
  private refreshPromise: Promise<Plan | null> | null = null;

  private constructor() {}

  static getInstance(): PlanManager {
    if (!PlanManager.instance) {
      PlanManager.instance = new PlanManager();
    }
    return PlanManager.instance;
  }

  // Check if cached plan is still valid
  private isCacheValid(): boolean {
    return this.planCache !== null && 
           (Date.now() - this.lastFetchTime) < this.CACHE_DURATION;
  }

  // Clear cache
  clearCache(): void {
    this.planCache = null;
    this.lastFetchTime = 0;
  }

  // Fetch plan data from backend
  private async fetchPlanData(): Promise<Plan | null> {
    try {
      const token = await authManager.getValidToken();
      if (!token) {
        throw new Error("No valid token");
      }

      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL;

      const response = await fetch(`${baseUrl}/get-subscriptions-by-email/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          email: user?.user?.email,
        }),
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          authManager.logout();
          return null;
        }

        console.log(`HTTP error! status: ${response.status}`);
        // throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.user_plan || null;
    } catch (error) {
      console.error("Error fetching plan data:", error);
      return null;
    }
  }

  // Get current plan (with caching)
  async getCurrentPlan(): Promise<Plan | null> {
    // Return cached data if still valid
    if (this.isCacheValid()) {
      return this.planCache;
    }

    // Prevent multiple simultaneous requests
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    this.refreshPromise = this.fetchPlanData();
    const result = await this.refreshPromise;
    this.refreshPromise = null;

    if (result) {
      this.planCache = result;
      this.lastFetchTime = Date.now();
    }

    return result;
  }

  // Force refresh plan data
  async refreshPlanData(): Promise<Plan | null> {
    this.clearCache();
    return this.getCurrentPlan();
  }

  // Get cached plan (synchronous, for immediate UI updates)
  getCachedPlan(): Plan | null {
    return this.planCache;
  }

  // Check if user has remaining videos
  hasRemainingVideos(): boolean {
    return this.planCache ? this.planCache.videos > 0 : false;
  }

  // Check if user has remaining avatars
  hasRemainingAvatars(): boolean {
    return this.planCache ? this.planCache.avatars > 0 : false;
  }

  // Get remaining days
  getRemainingDays(): number {
    if (!this.planCache?.end_date) return 0;
    
    const endDate = new Date(this.planCache.end_date);
    const today = new Date();
    const diffTime = Math.abs(endDate.getTime() - today.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }
}

export const planManager = PlanManager.getInstance();
export type { Plan }; 