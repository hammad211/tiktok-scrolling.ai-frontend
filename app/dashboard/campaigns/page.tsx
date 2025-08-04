"use client"

import { useState, useEffect } from "react"
import { Plus, HelpCircle } from "lucide-react"
import { Card } from "@/components/ui/card"
import { useRouter } from "next/navigation"

interface Campaign {
  id: string
  name: string
  next_video_interval: string[]
  status: "RUNNING" | "PAUSED" | "COMPLETED" | "SUCCEEDED" | "PENDING"
  task_id: string // Make sure we have taskId for status checking
}

const convertTo24HourFormat = (timeStr: string): string => {
  if (!timeStr) return ""
  const match = timeStr.match(/(\d{1,2}):(\d{2})\s?(AM|PM)?/i)
  if (!match) return ""

  let hours = Number.parseInt(match[1], 10)
  const minutes = Number.parseInt(match[2], 10)
  const period = match[3]?.toUpperCase()

  if (period === "PM" && hours < 12) {
    hours += 12
  } else if (period === "AM" && hours === 12) {
    hours = 0
  }
  return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`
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

  // Update next video times every minute
  useEffect(() => {
    const interval = setInterval(() => {
      // Force re-render to update the calculated times
      setCampaigns(prev => [...prev])
    }, 60000) // Update every minute

    return () => clearInterval(interval)
  }, [])

  // Set up polling for pending campaigns
  useEffect(() => {
    // Only poll if we have campaigns and we're not loading
    if (campaigns.length === 0 || isLoading) return

    console.log("Setting up polling for pending campaigns")

    // Create polling interval
    const intervalId = setInterval(() => {
      // Get all pending campaigns
      const pendingCampaigns = campaigns.filter((campaign) => campaign.status === "PENDING")

      if (pendingCampaigns.length === 0) {
        console.log("No pending campaigns to check")
        return
      }

      console.log(`Checking status for ${pendingCampaigns.length} pending campaigns`)

      // Check status for each pending campaign
      pendingCampaigns.forEach((campaign) => {
        // Use campaign.id as taskId if no explicit taskId is available
        const taskId = campaign.task_id
        checkCampaignStatus(taskId, campaign.id)
      })
    }, 10000) // Poll every 10 seconds

    // Clean up interval on unmount
    return () => {
      console.log("Cleaning up polling interval")
      clearInterval(intervalId)
    }
  }, [campaigns, isLoading])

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

  const checkCampaignStatus = async (taskId: string, campaignId: string) => {
    console.log(`Checking status for campaign ${campaignId} with taskId ${taskId}`)

    try {
      const statusRes = await fetch(`${baseUrl}/check-campaign-video-status/${taskId}/`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${jwtToken}`,
        },
      })

      if (!statusRes.ok) {
        console.error(`Failed to check status for campaign ${campaignId}: ${statusRes.status}`)
        return
      }

      const statusData = await statusRes.json()
      console.log(`Status update for campaign ${campaignId}:`, statusData)

      // Only update if the status has changed
      setCampaigns((prevCampaigns) =>
        prevCampaigns.map((campaign) =>
          campaign.id === campaignId && campaign.status !== statusData.status
            ? { ...campaign, status: statusData.status }
            : campaign,
        ),
      )
    } catch (err) {
      console.error(`Error checking status for campaign ${taskId}:`, err)
    }
  }

  const navigateToCreateCampaign = () => {
    router.push("/dashboard/create/campaign")
  }

  const calculateNextVideoTime = (campaign: Campaign): string => {
    if (!campaign.next_video_interval || !Array.isArray(campaign.next_video_interval)) {
      return "N/A"
    }

    const now = new Date()
    let minDiff = Number.POSITIVE_INFINITY

    if (campaign.next_video_interval.length === 0) {
      return "N/A"
    }

    campaign.next_video_interval.forEach((timeStr: string) => {
      if (!timeStr) return
      const twentyFourHourTime = convertTo24HourFormat(timeStr)
      if (!twentyFourHourTime) return

      const [hoursStr, minutesStr] = twentyFourHourTime.split(":")
      const hours = Number.parseInt(hoursStr, 10)
      const minutes = Number.parseInt(minutesStr, 10)

      if (isNaN(hours) || isNaN(minutes)) return

      const scheduledTime = new Date(now)
      scheduledTime.setHours(hours, minutes, 0, 0)

      if (scheduledTime < now) {
        scheduledTime.setDate(scheduledTime.getDate() + 1)
      }

      const diff = scheduledTime.getTime() - now.getTime()
      if (diff < minDiff) {
        minDiff = diff
      }
    })

    if (minDiff === Number.POSITIVE_INFINITY) {
      return "N/A"
    }

    const diffHours = Math.floor(minDiff / (1000 * 60 * 60))
    const diffMinutes = Math.floor((minDiff % (1000 * 60 * 60)) / (1000 * 60))

    return diffHours > 0 ? `${diffHours}h ${diffMinutes}m` : `${diffMinutes}m`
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

      {error && <div className="bg-destructive/15 text-destructive p-4 rounded-md mb-6">{error}</div>}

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
                          : campaign.status === "PENDING"
                            ? "bg-yellow-500 text-white"
                            : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {campaign.status === "SUCCEEDED" || campaign.status === "RUNNING"
                        ? "RUNNING"
                        : campaign.status === "PAUSED"
                          ? "PAUSED"
                          : campaign.status === "PENDING"
                            ? "PENDING"
                            : campaign.status}
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">Next video in {calculateNextVideoTime(campaign)}</p>
                  <div className="mt-4 bg-muted rounded-md h-48 flex items-center justify-center">
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground mb-2">Scheduled times:</p>
                      <div className="flex flex-wrap gap-1 justify-center">
                        {Array.isArray(campaign.next_video_interval) && campaign.next_video_interval.length > 0 ? (
                          campaign.next_video_interval.map((interval: string, index: number) => {
                            const time = new Date(`1970-01-01T${convertTo24HourFormat(interval)}:00`)
                            const formattedTime = time.toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                              hour12: true,
                            })
                            return (
                              <span
                                key={index}
                                className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded"
                              >
                                {formattedTime}
                              </span>
                            )
                          })
                        ) : (
                          <p className="text-xs text-muted-foreground">No times scheduled</p>
                        )}
                      </div>
                    </div>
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
