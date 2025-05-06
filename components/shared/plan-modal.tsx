"use client";

import { X, Check } from "lucide-react";
import { useEffect, useState } from "react";

interface User {
  user: {
    email: string;
  };
}

interface Plan {
  id: string;
  product_name: string;
  amount: number;
  currency: string;
  interval: string;
  stripe_price_id: string;
}

interface PlanModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PlanModal({ isOpen, onClose }: PlanModalProps) {
  const [plansInfo, setPlans] = useState<Plan[]>([]);
  const [currentPlan, setCurrentPlan] = useState<Plan | null>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    async function getPlans() {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
        const res = await fetch(`${baseUrl}/get-all-plans/`);
        if (res.status == 404) {
          console.error("Error fetching plans", res);
          return;
        }
        const data = await res.json();
        setPlans(data.plans.slice(0, 3));
      } catch (err) {
        console.error("Error fetching plans", err);
      } finally {
        setLoading(false);
      }
    }

    getPlans();
  }, []);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
      } catch (error) {
        console.error("Error parsing user from localStorage", error);
      }
    }
  }, []);

  useEffect(() => {
    async function getCurrentPlan() {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        console.log("user------->", user.user.email)
        const res = await fetch(`${baseUrl}/get-subscriptions-by-email/`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: user?.user?.email,
          }),
        });

        console.log("Response:", res.status);

        if (res.status == 404) {
          return;
        }

        const data = await res.json();
        setCurrentPlan(data.user_plan);
      } catch (err) {
        console.error("Error fetching current plan", err);
      } finally {
        setLoading(false);
      }
    }

    getCurrentPlan();
  }, []);

  async function handleCancelSubscription() {
    try {
      console.log("EMAIL: ", user?.user?.email )
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/cancel-subscription/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: user?.user?.email }),
      });
  
      if (res.status == 404) {
        const errorData = await res.json().catch(() => ({}));
        console.error('Cancel error:', errorData);
        throw new Error(`HTTP error! status: ${res.status}`);
      }
  
      const data = await res.json();
      alert("Subscription canceled successfully.");
      window.location.reload();
    } catch (err) {
      console.error("Error canceling subscription:", err);
      alert("Failed to cancel subscription. Please try again.");
    }
  }
  
  async function handleUpgrade(planId: string) {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/create-checkout-session/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          price_id: planId,
          email: user?.user?.email,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        console.error('Response error:', errorData);
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data = await res.json();
      window.location.href = data.sessionUrl;
    } catch (error) {
      console.error('Error during upgrade:', error);
    }
  }

  const isCurrentPlan = (plan: Plan) => {
    return currentPlan?.stripe_price_id === plan.id;
  }

  if (!isOpen) return null;

  const featuresList = [
    [
      "Generate 10 videos per month",
      "All 200+ UGC avatars included",
      "Unlimited viral hooks",
      "Create your own AI avatars (25 images, 5 videos)",
      "Basic avatar customization",
    ],
    [
      "Everything in Starter, plus...",
      "Generate 50 videos per month",
      "AI slideshow generator access",
      "Create your own AI avatars (100 images, 25 videos)",
      "Publish directly to TikTok",
      "Schedule and automate videos",
    ],
    [
      "Everything in Growth, plus...",
      "Generate 150 videos per month",
      "Advanced AI avatar customization",
      "Create your own AI avatars (200 images, 50 videos)",
      "Priority support",
      "Advanced analytics",
    ],
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-[#f8f8f6] w-full max-w-4xl rounded-lg shadow-xl relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
        >
          <X size={20} />
        </button>

        <div className="p-8">
          <h2 className="text-2xl font-semibold text-center mb-8">
            Start here and scale up
          </h2>

          {loading ? (
            <div className="text-center py-12 text-gray-500">
              Loading plans...
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {plansInfo.map((plan, index) => {
                const isCurrent = isCurrentPlan(plan);
                return (
                  <div key={plan.id} className="flex flex-col">
                    <div
                      className={`bg-white p-6 rounded-lg border relative flex-1 ${index === 1 ? "border-blue-200" : "border-gray-200"}`}
                    >
                      {index === 1 && (
                        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                          <span className="bg-blue-500 text-white text-xs px-3 py-1 rounded-full">
                            Most Popular
                          </span>
                        </div>
                      )}

                      <h3 className="text-lg font-medium mb-2">{plan.product_name}</h3>
                      <div className="flex items-baseline mb-4">
                        <span className="text-3xl font-bold">${plan.amount}</span>
                        <span className="text-gray-500 ml-1">per {plan.interval}</span>
                      </div>

                      <button
                        className={`w-full ${isCurrent
                          ? "bg-gray-300 cursor-not-allowed opacity-50"
                          : index === 1
                            ? "bg-black"
                            : "bg-[#ff5533]"
                          } text-white py-2 rounded-md font-medium mb-6`}
                        onClick={() => isCurrent ? undefined : handleUpgrade(plan.id)}
                        disabled={isCurrent}
                      >
                        {isCurrent ? "Current Plan" : "Upgrade"}
                      </button>

                      <div className="space-y-3">
                        {featuresList[index].map((text, i) => (
                          <Feature key={i} text={text} />
                        ))}
                      </div>
                    </div>

                    {isCurrent && (
                      <button
                        onClick={handleCancelSubscription}
                        className="mt-4 w-full bg-red-600 text-white py-2 rounded-md font-medium hover:bg-red-700"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                );
              })}

            </div>
          )}

          <div className="mt-8 bg-[#f8f8f6] p-6 rounded-lg border border-gray-200 flex justify-between items-center">
            <div>
              <h3 className="text-lg font-medium">Unlimited Plan</h3>
              <p className="text-gray-600">
                Unlimited videos, unlimited AI avatars, and priority support.
              </p>
            </div>
            <button className="bg-black text-white px-4 py-2 rounded-md">
              Contact Sales
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Feature({ text }: { text: string }) {
  return (
    <div className="flex items-start">
      <Check size={16} className="text-gray-500 mt-0.5 mr-2 shrink-0" />
      <span className="text-sm text-gray-700">{text}</span>
    </div>
  );
}
