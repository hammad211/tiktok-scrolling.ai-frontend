"use client"

import { useState } from "react"
import { Plus, HelpCircle } from "lucide-react"
import { Card } from "@/components/ui/card"
import { useRouter } from "next/navigation"

interface AdCampaign {
  id: string
  name: string
  status: "RUNNING" | "PAUSED"
  nextVideo: string
}

export default function AdsCampaignPage() {
  const router = useRouter()
  
  // Static data matching the image
  const adCampaigns: AdCampaign[] = [
    {
      id: "1",
      name: "Campaign #2",
      status: "PAUSED",
      nextVideo: "Next video in about 3 hours"
    },
    {
      id: "2", 
      name: "Goated",
      status: "RUNNING",
      nextVideo: "Next video in about 3 hours"
    }
  ]

  const navigateToCreateCampaign = () => {
    // You can implement navigation to create ads campaign page later
    console.log("Navigate to create ads campaign")
  }

  const navigateToEditCampaign = (campaign: AdCampaign) => {
    // You can implement navigation to edit ads campaign page later
    console.log("Navigate to edit ads campaign:", campaign.name)
  }

  return (
    <div className="container mx-auto py-6 max-w-9xl">
      <div className="flex items-center mb-8">
        <h1 className="text-3xl font-bold">Ad Campaigns</h1>
        <HelpCircle className="ml-2 h-5 w-5 text-muted-foreground" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {adCampaigns.map((campaign) => (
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
                    campaign.status === "RUNNING"
                      ? "bg-green-500 text-white"
                      : "bg-red-500 text-white"
                  }`}
                >
                  {campaign.status === "RUNNING" ? "Running" : "Paused"}
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-4">{campaign.nextVideo}</p>
              <div className="mt-4 bg-muted rounded-md h-48 flex items-center justify-center">
                <p className="text-sm text-muted-foreground">
                  {campaign.nextVideo}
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
      </div>
    </div>
  )
} 