"use client"

import { useEffect, useState } from "react"
import { X, Check } from "lucide-react"

interface User {
  user: {
    email: string
  }
}

interface Plan {
  id: string
  product_name: string
  amount: number
  currency: string
  interval: string
  stripe_price_id: string
}

interface PlanModalProps {
  isOpen: boolean
  onClose: () => void
}

export function PlanModal({ isOpen, onClose }: PlanModalProps) {
  const [plans, setPlans] = useState<Plan[]>([])
  const [currentPlan, setCurrentPlan] = useState<Plan | null>(null)
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<User | null>(null)
  const [confirmationModal, setConfirmationModal] = useState<{
    isOpen: boolean
    priceId: string
    isUpgrade: boolean
  } | null>(null)

  const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL

  useEffect(() => {
    const storedUser = getStoredUser()
    if (storedUser) setUser(storedUser)
  }, [])

  useEffect(() => {
    if (!isOpen) return
    fetchPlans()
    fetchCurrentPlan()
  }, [isOpen])

  const getStoredUser = (): User | null => {
    try {
      const raw = localStorage.getItem("user")
      return raw ? JSON.parse(raw) : null
    } catch (error) {
      console.error("Error parsing user from localStorage", error)
      return null
    }
  }

  const fetchPlans = async () => {
    try {
      const jwtToken = localStorage.getItem("jwtToken") || "{}"
      const res = await fetch(`${baseUrl}/get-all-plans/`, {
        method: "GET",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${jwtToken}` },
      })
      if (!res.ok) throw new Error("Failed to fetch plans")
      const data = await res.json()
      setPlans(data.plans.slice(0, 3))
    } catch (error) {
      console.error("Error fetching plans:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchCurrentPlan = async () => {
    try {
      const jwtToken = localStorage.getItem("jwtToken") || "{}"
      const res = await fetch(`${baseUrl}/get-subscriptions-by-email/`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${jwtToken}` },
        body: JSON.stringify({ email: user?.user?.email }),
      })
      if (!res.ok) return
      const data = await res.json()
      setCurrentPlan(data.user_plan)
    } catch (error) {
      console.error("Error fetching current plan:", error)
    }
  }

  const handleUpgrade = async (priceId: string) => {
    try {
      const jwtToken = localStorage.getItem("jwtToken") || "{}"
      const res = await fetch(`${baseUrl}/create-checkout-session/`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${jwtToken}` },
        body: JSON.stringify({
          price_id: priceId,
          email: user?.user?.email,
        }),
      })
      if (!res.ok) throw new Error("Checkout session creation failed")
      const data = await res.json()
      window.location.href = data.sessionUrl
    } catch (error) {
      console.error("Error during upgrade:", error)
      alert("Upgrade failed. Please try again.")
    }
  }
  const handleUpgradeSubscription = async (priceId: string) => {
    try {
      const jwtToken = localStorage.getItem("jwtToken") || "{}"
      const res = await fetch(`${baseUrl}/upgrade-subscription/`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${jwtToken}` },
        body: JSON.stringify({
          price_id: priceId,
          email: user?.user?.email,
        }),
      })
      if (!res.ok) throw new Error("Subscription upgrade failed")
      const data = await res.json()
      window.location.href = "dashboard"
    } catch (error) {
      console.error("Error during upgrade:", error)
      alert("Upgrade failed. Please try again.")
    }
  }
  const handleCancelSubscription = async () => {
    try {
      const jwtToken = localStorage.getItem("jwtToken") || "{}"
      const res = await fetch(`${baseUrl}/cancel-subscription/`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${jwtToken}` },
        body: JSON.stringify({ email: user?.user?.email }),
      })

      if (!res.ok) throw new Error("Cancellation failed")
      await res.json()
      alert("Subscription canceled successfully.")
      window.location.reload()
    } catch (error) {
      console.error("Error canceling subscription:", error)
      alert("Failed to cancel subscription. Please try again.")
    }
  }

  const showUpgradeConfirmation = (priceId: string, isUpgrade: boolean) => {
    setConfirmationModal({
      isOpen: true,
      priceId,
      isUpgrade,
    })
  }

  const isCurrentPlan = (plan: Plan) => currentPlan?.stripe_price_id === plan.id

  if (!isOpen) return null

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
  ]

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-[#f8f8f6] w-full max-w-4xl rounded-lg shadow-xl relative max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-gray-700">
          <X size={20} />
        </button>

        <div className="p-8">
          <h2 className="text-2xl font-semibold text-center mb-8">Start here and scale up</h2>

          {loading ? (
            <div className="text-center py-12 text-gray-500">Loading plans...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {plans.map((plan, index) => {
                const current = isCurrentPlan(plan)

                return (
                  <div key={plan.id} className="flex flex-col">
                    <div
                      className={`bg-white p-6 rounded-lg border relative flex-1 ${
                        index === 1 ? "border-blue-200" : "border-gray-200"
                      }`}
                    >
                      {index === 1 && (
                        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                          <span className="bg-blue-500 text-white text-xs px-3 py-1 rounded-full">Most Popular</span>
                        </div>
                      )}

                      <h3 className="text-lg font-medium mb-2">{plan.product_name}</h3>
                      <div className="flex items-baseline mb-4">
                        <span className="text-3xl font-bold">${plan.amount}</span>
                        <span className="text-gray-500 ml-1">/ {plan.interval}</span>
                      </div>

                      <button
                        className={`w-full text-white py-2 rounded-md font-medium mb-6 ${
                          current
                            ? "bg-gray-300 cursor-not-allowed opacity-50"
                            : index === 1
                              ? "bg-black"
                              : "bg-[#0F8BFF]"
                        }`}
                        disabled={current}
                        onClick={() => {
                          if (!current) {
                            showUpgradeConfirmation(plan.id, !!currentPlan)
                          }
                        }}
                      >
                        {current ? "Current Plan" : "Upgrade"}
                      </button>

                      <div className="space-y-3">
                        {featuresList[index].map((text, i) => (
                          <Feature key={i} text={text} />
                        ))}
                      </div>
                      {current && (
                        <button
                          onClick={handleCancelSubscription}
                          className="mt-4 w-full bg-[#0F8BFF] text-white py-2 rounded-md font-medium hover:bg-red-700"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          <div className="mt-8 bg-[#f8f8f6] p-6 rounded-lg border border-gray-200 flex justify-between items-center">
            <div>
              <h3 className="text-lg font-medium">Unlimited Plan</h3>
              <p className="text-gray-600">Unlimited videos, unlimited AI avatars, and priority support.</p>
            </div>
            <button className="bg-black text-white px-4 py-2 rounded-md">Contact Sales</button>
          </div>
        </div>
      </div>
      {/* Confirmation Modal */}
      {confirmationModal && confirmationModal.isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60]">
          <div className="bg-white w-full max-w-md rounded-lg shadow-xl p-6">
            <h3 className="text-lg font-medium mb-4">Confirm Upgrade</h3>
            <p className="text-gray-600 mb-6">Are you sure you want to upgrade your subscription?</p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setConfirmationModal(null)}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                No
              </button>
              <button
                onClick={() => {
                  if (confirmationModal.isUpgrade) {
                    handleUpgradeSubscription(confirmationModal.priceId)
                  } else {
                    handleUpgrade(confirmationModal.priceId)
                  }
                  setConfirmationModal(null)
                }}
                className="px-4 py-2 bg-[#0F8BFF] text-white rounded-md hover:bg-[#e64a2e]"
              >
                Yes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Feature({ text }: { text: string }) {
  return (
    <div className="flex items-start">
      <Check size={16} className="text-gray-500 mt-0.5 mr-2 shrink-0" />
      <span className="text-sm text-gray-700">{text}</span>
    </div>
  )
}
