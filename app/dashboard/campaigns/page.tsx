"use client"

import { useState, useEffect } from "react"
import { Plus, HelpCircle } from "lucide-react"
import { Card } from "@/components/ui/card"
import { useRouter } from "next/navigation"

interface Campaign {
  id: string
  name: string
  next_video_interval: string
  status: "RUNNING" | "PAUSED" | "COMPLETED" | "SUCCEEDED"
}

export default function CampaignsPage() {
  const jwtToken = localStorage.getItem("jwtToken")
  const user = localStorage.getItem("user")
  const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    fetchCampaigns()
  }, [])

  const fetchCampaigns = async () => {
    const tokenuser = JSON.parse(user || "{}")
    const payload = {
      email: tokenuser?.user?.email,
    }

    console.log("📤 Sending email payload to backend:", payload)

    try {
      const response = await fetch(`${baseUrl}/get-user-campaigns/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        throw new Error("Failed to fetch campaigns")
      }

      const data = await response.json()
      console.log(data)
      setCampaigns(data.campaigns)
    } catch (err) {
      setError("Error loading campaigns. Please try again.")
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  const navigateToCreateCampaign = () => {
    router.push("/dashboard/create/campaign")
  }

  const navigateToEditCampaign = (campaign: Campaign) => {
    localStorage.setItem("selectedCampaign", JSON.stringify(campaign))
    router.push("/dashboard/campaigns/edit")
  }

  return (
    <div className="container mx-auto py-6 max-w-9xl">
      <div className="flex items-center mb-8">
        <h1 className="text-3xl font-bold">Ad Campaigns</h1>
        <HelpCircle className="ml-2 h-5 w-5 text-muted-foreground" />
      </div>

      {error && (
        <div className="bg-destructive/15 text-destructive p-4 rounded-md mb-6">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {isLoading ? (
          <div className="col-span-2 h-64 flex items-center justify-center">
            <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
          </div>
        ) : (
          <>
            {campaigns.map((campaign) => (
              <Card
                key={campaign.id}
                className="overflow-hidden cursor-pointer hover:bg-muted/40 transition-colors"
                onClick={() => navigateToEditCampaign(campaign)}
              >
                <div className="p-6">
                  <div className="flex justify-between items-start mb-2">
                    <h2 className="text-xl font-bold">{campaign.name}</h2>
                    <div
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        campaign.status === "SUCCEEDED" || campaign.status === "RUNNING"
                          ? "bg-green-500 text-white"
                          : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {campaign.status === "SUCCEEDED" || campaign.status === "RUNNING"
                        ? "RUNNING"
                        : campaign.status === "PAUSED"
                        ? "PAUSED"
                        : "PENDING"}
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Next video in {campaign.next_video_interval} minutes
                  </p>
                  <div className="mt-4 bg-muted rounded-md h-48 flex items-center justify-center">
                    <p className="text-sm text-muted-foreground">
                      Next video in {campaign.next_video_interval} minutes
                    </p>
                  </div>
                </div>
              </Card>
            ))}

            <Card
              className="flex items-center justify-center h-64 bg-muted/50 border-dashed cursor-pointer hover:bg-muted/70 transition-colors"
              onClick={navigateToCreateCampaign}
            >
              <div className="flex flex-col items-center gap-2 text-muted-foreground">
                <Plus className="h-6 w-6" />
                <span>New campaign</span>
              </div>
            </Card>
          </>
        )}
      </div>
    </div>
  )
}
