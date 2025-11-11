"use client";

import { useEffect, useState } from "react";
import FeatureCardGrid from "../../components/dashboard/featureCardGrid";
import SlideCard from "@/components/dashboard/slideCard";
import { ImageIcon } from "lucide-react";
import { useRouter } from "next/navigation";

interface Plan {
  id: string;
  product_name: string;
  amount: number;
  currency: string;
  interval: string;
  stripe_price_id: string;
}

export default function Page() {
  const [currentPlan, setCurrentPlan] = useState<Plan | null>(null);
  const router = useRouter();

  useEffect(() => {
    const getCurrentPlan = async () => {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        const jwtToken = localStorage.getItem("jwtToken") || "{}";
        const res = await fetch(`${baseUrl}/get-subscriptions-by-email/`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${jwtToken}`
          },
          body: JSON.stringify({
            email: user?.user?.email,
          }),
        });
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const data = await res.json();
        setCurrentPlan(data.user_plan);
      } catch (err) {
        console.error("Error fetching current plan", err);
      }
    };

    getCurrentPlan();
  }, []);

  const steps = [
    {
      icon: (
        <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
          <ImageIcon className="text-green-600" size={16} />
        </div>
      ),
      title: "AI slideshow generator",
      description: "Create & publish AI image slideshows to TikTok",
    },
    {
      icon: (
        <div className="w-10 h-10 rounded-md bg-violet-200 flex items-center justify-center text-violet-500 font-semibold">
          S
        </div>
      ),
      title: "Subscription required",
      description: "Estimated 2-3 minutes",
      disabled: !!currentPlan,
    },
    {
      icon: (
        <div className="rounded-md flex items-center justify-center">
          <img
            src="/tiktok-logo.png"
            alt="TikTok"
            width={40}
            height={40}
            className="object-contain"
          />
        </div>
      ),
      title: "Connect TikTok account",
      description: "Estimated 30 seconds",
      href: "/dashboard/settings?section=connected-accounts"
    },
    {
      title: "Add your first product",
      description: "Estimated 30 seconds",
      href: "/dashboard/settings?section=products"
    },
    {
      title: "Upload product demo video",
      description: "Estimated 30 seconds",
      href: "/dashboard/settings?section=demos"
    },
  ];

  return (
    <div className="flex flex-col items-center w-full">
      <div className="rounded-md p-2 mt-4">
        <img
          src="/logo.png"
          alt="ScrollerAI Logo"
          width={250}
          height={68}
        />
      </div>
      <div className="w-5/12 justify-center">
        <FeatureCardGrid />
        <div className="mt-6 mb-12 px-4">
          <SlideCard
            icon={steps[0].icon}
            title={steps[0].title}
            description={steps[0].description}
          />
        </div>
        {steps.slice(1).map((step, index) => (
          <div className="p-2 px-4" key={index}>
            <SlideCard
              icon={step.icon}
              title={step.title}
              description={step.description}
              disabled={step.disabled}
              href={step.href}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
