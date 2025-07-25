import { useState, useEffect, useCallback } from "react";
import { planManager, Plan } from "@/lib/planManager";

export const usePlan = () => {
  const [plan, setPlan] = useState<Plan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch plan data
  const fetchPlan = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const planData = await planManager.getCurrentPlan();
      setPlan(planData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch plan");
    } finally {
      setLoading(false);
    }
  }, []);

  // Force refresh plan data
  const refreshPlan = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const planData = await planManager.refreshPlanData();
      setPlan(planData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to refresh plan");
    } finally {
      setLoading(false);
    }
  }, []);

  // Initialize with cached data and fetch fresh data
  useEffect(() => {
    // Set initial cached data if available
    const cachedPlan = planManager.getCachedPlan();
    if (cachedPlan) {
      setPlan(cachedPlan);
      setLoading(false);
    }

    // Fetch fresh data
    fetchPlan();
  }, [fetchPlan]);

  // Set up periodic refresh (every 5 minutes)
  useEffect(() => {
    const interval = setInterval(() => {
      fetchPlan();
    }, 5 * 60 * 1000); // 5 minutes

    return () => clearInterval(interval);
  }, [fetchPlan]);

  return {
    plan,
    loading,
    error,
    refreshPlan,
    hasRemainingVideos: planManager.hasRemainingVideos(),
    hasRemainingAvatars: planManager.hasRemainingAvatars(),
    remainingDays: planManager.getRemainingDays(),
  };
}; 