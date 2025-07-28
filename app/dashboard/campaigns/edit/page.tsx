"use client"

import { useState, useEffect, useRef } from "react"
import { ArrowLeft, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useRouter } from "next/navigation"

interface DemoVideo {
  id: string
  title: string
  thumbnail: string
  status: string
  createdAt: string
  url: string
}

interface GeneratingVideo {
  id: string
  status: "generating" | "pending"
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

export default function CampaignPage() {
  const initializedRef = useRef(false)
  const justInitializedRef = useRef(false)
  const [campaign, setCampaign] = useState(() => {
    const campaignRaw = localStorage.getItem("selectedCampaign")
    return campaignRaw ? JSON.parse(campaignRaw) : {}
  })
  const [campaignName, setCampaignName] = useState<string>(campaign.name || "")
  const [isEditingName, setIsEditingName] = useState(false)
  const [nextVideoTime, setNextVideoTime] = useState("calculating...")
  const [scheduledTimes, setScheduledTimes] = useState<string[]>(campaign.next_video_interval || [])
  const [selectedAccount, setSelectedAccount] = useState<string>("no-account")

  const [demoVideos, setDemoVideos] = useState<DemoVideo[]>([])
  const [generatingVideos, setGeneratingVideos] = useState<GeneratingVideo[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [isPolling, setIsPolling] = useState<boolean>(false)

  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false)
  const [uploadsPerDay, setUploadsPerDay] = useState<string>("2")
  const [uploadTimes, setUploadTimes] = useState<string[]>([""])
  const [timezone, setTimezone] = useState<string>(Intl.DateTimeFormat().resolvedOptions().timeZone)

  // Add state for delete confirmation modal
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false)
  const [isDeleting, setIsDeleting] = useState<boolean>(false)

  const [connectedAccounts, setConnectedAccounts] = useState<any[]>([])

  const router = useRouter()
  const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL
  const user = localStorage.getItem("user")
  const jwtToken = localStorage.getItem("jwtToken")

  const navigateToCreateCampaign = () => {
    router.push("/dashboard/campaigns")
  }

  const fetchCampaign = async () => {
    try {
      const res = await fetch(`${baseUrl}/get-campaign-by-id/${campaign.id}/`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("jwtToken")}`,
        },
      })

      if (!res.ok) {
        throw new Error(`Failed to fetch campaign: ${res.status}`)
      }

      const data = await res.json()
      setCampaign(data)
      setCampaignName(data.name || "")

      // Start polling if campaign is in PENDING state
      if (data.status === "PENDING" && data.taskId) {
        startPolling(data.taskId)
      } else {
        stopPolling()
      }

      return data
    } catch (err) {
      console.error("Error fetching campaign:", err)
      setError("Failed to load campaign details")
      return null
    }
  }

  // Polling mechanism
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null)

  const startPolling = (taskId: string) => {
    if (isPolling) return

    setIsPolling(true)

    // Clear any existing interval
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current)
    }

    // Set up new polling interval
    pollingIntervalRef.current = setInterval(() => {
      checkCampaignStatus(taskId)
    }, 10000) // Poll every 10 seconds
  }

  const stopPolling = () => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current)
      pollingIntervalRef.current = null
      setIsPolling(false)
    }
  }

  const checkCampaignStatus = async (taskId: string) => {
    try {
      const statusRes = await fetch(`${baseUrl}/check-campaign-video-status/${taskId}/`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${jwtToken}`,
        },
      })

      if (!statusRes.ok) {
        console.error(`Failed to check status: ${statusRes.status}`)
        return
      }

      const statusData = await statusRes.json()

      // If status has changed, update campaign data
      if (statusData.status && statusData.status !== campaign.status) {

        // If status is now SUCCEEDED or RUNNING, refresh campaign data to get video URL
        if (statusData.status === "SUCCEEDED" || statusData.status === "RUNNING") {
          const updatedCampaign = await fetchCampaign()

          if (updatedCampaign) {
            // Update localStorage with the latest campaign data
            localStorage.setItem("selectedCampaign", JSON.stringify(updatedCampaign))

            // Stop polling as we've reached a final state
            stopPolling()
          }
        } else {
          // Just update the status
          setCampaign((prev) => ({
            ...prev,
            status: statusData.status,
          }))
        }
      }
    } catch (err) {
      console.error("Error checking campaign status:", err)
    }
  }

  // Clean up polling on unmount
  useEffect(() => {
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current)
      }
    }
  }, [])

  useEffect(() => {
    fetchCampaign()
  }, [])

  useEffect(() => {
    
    if (isEditModalOpen && !initializedRef.current) {
      const campaignInterval = campaign.next_video_interval
      if (Array.isArray(campaignInterval) && campaignInterval.length > 0) {
        const newTimesFromCampaign = campaignInterval.map((t) =>
          typeof t === "string" ? convertTo24HourFormat(t) : "",
        )
        setUploadsPerDay(newTimesFromCampaign.length.toString())
        setUploadTimes(newTimesFromCampaign)
        justInitializedRef.current = true
      } else {
        const count = Number.parseInt(uploadsPerDay, 10)
        const validCount = isNaN(count) || count < 1 ? 2 : count
        setUploadsPerDay(validCount.toString())
        setUploadTimes(Array(validCount).fill(""))
        justInitializedRef.current = true
      }
      initializedRef.current = true
    }
    if (!isEditModalOpen) {
      initializedRef.current = false
    }
  }, [isEditModalOpen, campaign])

  useEffect(() => {
    if (!isEditModalOpen) return
    if (justInitializedRef.current) {
      justInitializedRef.current = false
      return
    }
    const newCount = Number.parseInt(uploadsPerDay, 10) || 1
    setUploadTimes((currentTimes) => {
      const currentLength = currentTimes.length
      if (currentLength === newCount) {
        return currentTimes
      }
      const newTimesArray = Array(newCount)
      for (let i = 0; i < newCount; i++) {
        newTimesArray[i] = currentTimes[i] || ""
      }
      return newTimesArray
    })
  }, [uploadsPerDay, isEditModalOpen])

  useEffect(() => {
    fetchDemos()
    const calculateNextVideoTime = () => {
      if (!campaign.next_video_interval || !Array.isArray(campaign.next_video_interval)) {
        setNextVideoTime("N/A")
        return
      }

      const now = new Date()
      let minDiff = Number.POSITIVE_INFINITY

      if (campaign.next_video_interval.length === 0) {
        setNextVideoTime("N/A")
        return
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
        setNextVideoTime("N/A")
        return
      }

      const diffHours = Math.floor(minDiff / (1000 * 60 * 60))
      const diffMinutes = Math.floor((minDiff % (1000 * 60 * 60)) / (1000 * 60))

      setNextVideoTime(diffHours > 0 ? `${diffHours}h ${diffMinutes}m` : `${diffMinutes}m`)
    }

    calculateNextVideoTime()
    const interval = setInterval(calculateNextVideoTime, 60000)
    return () => clearInterval(interval)
  }, [campaign.next_video_interval])

  const fetchDemos = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const userRaw = localStorage.getItem("user")
      const tokenUser = userRaw ? JSON.parse(userRaw) : {}
      const jwtToken = localStorage.getItem("jwtToken") || ""

      const res = await fetch(`${baseUrl}/get-all-demos-by-id/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          email: tokenUser?.user?.email,
        }),
      })

      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`)
      const data = await res.json()

      setDemoVideos(data.demos || [])
      setGeneratingVideos((prev) => prev.filter((video) => video.status === "generating" || video.status === "pending"))
    } catch (err) {
      console.error(`Error fetching demos`, err)
      setError("Error loading demos. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSaveSchedule = async () => {
    try {
      const jwtToken = localStorage.getItem("jwtToken") || ""
      const validUploadTimes = uploadTimes.filter((time) => time && time.match(/^\d{2}:\d{2}$/))

      const res = await fetch(`${baseUrl}/update-campaign/${campaign.id}/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({ next_video_interval: validUploadTimes }),
      })

      if (!res.ok) throw new Error("Failed to update schedule")

      const responseData = await res.json()
      localStorage.setItem("selectedCampaign", JSON.stringify(responseData))
      fetchCampaign()
      setScheduledTimes(responseData.next_video_interval || [])
      setUploadTimes(responseData.next_video_interval || [])
      setIsEditModalOpen(false)
    } catch (err) {
      console.error("Error updating schedule:", err)
    }
  }

  const handleCampaignNameEdit = async () => {
    if (isEditingName) {
      try {
        const jwtToken = localStorage.getItem("jwtToken") || ""
        const res = await fetch(`${baseUrl}/update-campaign/${campaign.id}/`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${jwtToken}`,
          },
          body: JSON.stringify({ name: campaignName }),
        })

        if (!res.ok) throw new Error("Failed to update campaign name")

        const responseData = await res.json()
        localStorage.setItem("selectedCampaign", JSON.stringify(responseData))
        fetchCampaign()
        setCampaign(responseData)
      } catch (err) {
        console.error("Error updating campaign name:", err)
      }
    }
    setIsEditingName(!isEditingName)
  }

  // Add delete campaign function
  const deleteCampaign = async () => {
    try {
      setIsDeleting(true)
      const tokenuser = JSON.parse(user || "{}")
      const payload = {
        email: tokenuser?.user?.email,
      }

      const response = await fetch(`${baseUrl}/delete-campaign/${campaign.id}/`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        throw new Error("Failed to delete campaign")
      }

      // On successful deletion, navigate back to campaigns page
      router.push("/dashboard/campaigns")
    } catch (error) {
      console.error("Error deleting campaign:", error)
      setError("Failed to delete campaign. Please try again.")
    } finally {
      setIsDeleting(false)
      setIsDeleteModalOpen(false)
    }
  }

  const handleDeleteCampaign = async () => {
    setIsDeleting(true)
    try {
      const jwtToken = localStorage.getItem("jwtToken") || ""
      const res = await fetch(`${baseUrl}/api/delete-campaign/${campaign.id}/`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
      })

      if (!res.ok) {
        const errorData = await res.json()
        throw new Error(errorData.error || "Failed to delete campaign")
      }

      const responseData = await res.json()

      // Clear localStorage and navigate back to campaigns
      localStorage.removeItem("selectedCampaign")
      router.push("/dashboard/campaigns")
    } catch (err) {
      console.error("Error deleting campaign:", err)
      setError(err instanceof Error ? err.message : "Failed to delete campaign")
    } finally {
      setIsDeleting(false)
      setIsDeleteModalOpen(false)
    }
  }
  
  const handleAccountChange = async (accountId: string) => {
    setSelectedAccount(accountId)
    try {
      const userRaw = localStorage.getItem("user")
      const tokenUser = userRaw ? JSON.parse(userRaw) : {}
      const jwtToken = localStorage.getItem("jwtToken") || ""
      
      // Update the user's selected account
      await fetch(`${baseUrl}/update-selected-account/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          email: tokenUser?.user?.email,
          tiktok_account_id: accountId,
        }),
      })
      
      // Update the campaign's selected account for video publishing
      await fetch(`${baseUrl}/update-campaign/${campaign.id}/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          selected_tiktok_account_id: accountId,
        }),
      })
      
      // Update user in localStorage
      tokenUser.user.selected_tiktok_account = accountId
      localStorage.setItem("user", JSON.stringify(tokenUser))
      
      console.log(`Campaign ${campaign.id} updated to use TikTok account ${accountId}`)
    } catch (error) {
      console.error("Error updating selected account:", error)
    }
  }

  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        const userRaw = localStorage.getItem("user")
        const tokenUser = userRaw ? JSON.parse(userRaw) : {}
        const jwtToken = localStorage.getItem("jwtToken") || ""
        const res = await fetch(`${baseUrl}/get-all-accounts/`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${jwtToken}`,
          },
          body: JSON.stringify({ email: tokenUser?.user?.email }),
        })
        if (!res.ok) throw new Error("Failed to fetch TikTok accounts")
        const data = await res.json()
        setConnectedAccounts(Array.isArray(data.accounts) ? data.accounts : [])
        // Set selected account from user if available
        if (tokenUser?.user?.selected_tiktok_account) {
          setSelectedAccount(tokenUser.user.selected_tiktok_account.toString())
        } else if (data.accounts && data.accounts.length > 0) {
          setSelectedAccount(data.accounts[0].id.toString())
        } else {
          setSelectedAccount("no-account")
        }
      } catch {
        setConnectedAccounts([])
        setSelectedAccount("no-account")
      }
    }
    fetchAccounts()
  }, [baseUrl])

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="mb-6">
        <Button
          variant="ghost"
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
          onClick={navigateToCreateCampaign}
        >
          <ArrowLeft size={16} />
          <span>Back to campaigns</span>
        </Button>
      </div>

      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-2">
          {isEditingName ? (
            <input
              type="text"
              value={campaignName}
              onChange={(e) => setCampaignName(e.target.value)}
              onBlur={handleCampaignNameEdit}
              onKeyDown={(e) => e.key === "Enter" && handleCampaignNameEdit()}
              className="text-3xl font-bold border border-gray-300 rounded px-2 py-1"
              placeholder="Campaign Name"
              autoFocus
            />
          ) : (
            <h1 className="text-3xl font-bold">{campaignName || "Campaign Name"}</h1>
          )}
          <Button variant="ghost" className="text-blue-500 hover:text-blue-700" onClick={handleCampaignNameEdit}>
            {isEditingName ? "Save" : "Edit"}
          </Button>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="bg-blue-500 text-white hover:bg-blue-600">
            Edit details
          </Button>
          <Button
            variant="outline"
            onClick={async () => {
              const newStatus = campaign.status === "PAUSED" ? "RUNNING" : "PAUSED"
              const action = newStatus === "PAUSED" ? "paused" : "resumed"

              try {
                const jwtToken = localStorage.getItem("jwtToken") || ""
                const res = await fetch(`${baseUrl}/update-campaign/${campaign.id}/`, {
                  method: "PATCH",
                  headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${jwtToken}`,
                  },
                  body: JSON.stringify({ status: newStatus }),
                })

                if (!res.ok) throw new Error(`Failed to ${action} campaign`)

                const responseData = await res.json()
                localStorage.setItem("selectedCampaign", JSON.stringify(responseData))

                setCampaign(responseData)
              } catch (err) {
                console.error(`Failed to ${action} campaign:`, err)
              }
            }}
          >
            {campaign.status === "PAUSED" ? "Resume Campaign" : "Pause Campaign"}
          </Button>
          <Button variant="destructive" onClick={() => setIsDeleteModalOpen(true)} disabled={isDeleting}>
            {isDeleting ? "Deleting..." : "Delete Campaign"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Card className="p-6 relative">
          <div className="flex justify-between items-start">
            <p className="text-gray-500 mb-2">Next video</p>
            <Button
              variant="ghost"
              className="text-gray-500 absolute top-4 right-4 border border-gray-300"
              onClick={() => setIsEditModalOpen(true)}
            >
              Edit
            </Button>
          </div>
          <h2 className="text-2xl font-semibold text-center mb-4">in about {nextVideoTime}</h2>
          {(() => {
            const now = new Date()

            const intervalsWithTime = Array.isArray(campaign.next_video_interval)
              ? campaign.next_video_interval.map((interval: string) => {
                  const [hours, minutes] = interval.split(":").map(Number)
                  const date = new Date()
                  date.setHours(hours, minutes, 0, 0)
                  return date
                })
              : []

            const nearestIndex = intervalsWithTime.reduce(
              (nearestIdx: number, date: Date, idx: number, arr: Date[]) => {
                if (date > now) {
                  if (nearestIdx === -1 || date < arr[nearestIdx]) {
                    return idx
                  }
                }
                return nearestIdx
              },
              -1,
            )

            return Array.isArray(campaign.next_video_interval)
              ? campaign.next_video_interval.map((interval: string, index: number) => {
                  const time = new Date(`1970-01-01T${interval}:00`)
                  const formattedTime = time.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: true,
                  })

                  const isNearest = index === nearestIndex

                  return (
                    <button
                      key={index}
                      className={`text-sm border px-3 py-1 rounded-md mr-2 mb-2 ${
                        isNearest ? "bg-blue-300 bg-opacity-50" : ""
                      }`}
                    >
                      {formattedTime}
                    </button>
                  )
                })
              : null
          })()}
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Auto-publishing</h3>
          <RadioGroup value={selectedAccount} onValueChange={handleAccountChange} className="space-y-3">
            {connectedAccounts && connectedAccounts.length > 0 ? (
              connectedAccounts.map((account) => (
                <div className="flex items-center space-x-2" key={account.id}>
                  <RadioGroupItem value={account.id.toString()} id={`account-${account.id}`} />
                  <Label htmlFor={`account-${account.id}`}>{account.username}</Label>
                </div>
              ))
            ) : (
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="no-account" id="no-account" />
                <Label htmlFor="no-account">No Account</Label>
              </div>
            )}
          </RadioGroup>
          <Button
            variant="ghost"
            className="text-blue-500 mt-4 pl-0"
            onClick={() => router.push("/dashboard/settings?section=connected-accounts")}
          >
            <Plus size={16} className="mr-1" />
            Add TikTok Account
          </Button>
        </Card>
      </div>

      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Videos</h2>
        {isLoading ? (
          <div className="text-center py-8">Loading videos...</div>
        ) : error ? (
          <div className="text-center py-8 text-red-500">{error}</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {campaign?.status === "PENDING" ? (
              <Card className="overflow-hidden">
                <div className="relative aspect-[9/16] bg-gray-100 flex items-center justify-center">
                  <div className="text-center p-4">
                    <svg
                      className="mx-auto mb-2 animate-spin h-6 w-6 text-gray-500"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8h4z"
                      ></path>
                    </svg>
                    <p className="text-sm text-gray-600">{isPolling ? "Checking status..." : "Video Generating..."}</p>
                  </div>
                </div>
              </Card>
            ) : campaign?.url ? (
              <Card className="overflow-hidden">
                <div className="relative aspect-[9/16] bg-gray-100">
                  <video src={campaign.url} controls className="w-full h-full object-cover" />
                </div>
              </Card>
            ) : (
              <div className="col-span-full text-center py-8 text-gray-500">No video found</div>
            )}
          </div>
        )}
      </div>

      {/* Schedule Edit Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Update Schedule</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <p className="text-sm text-gray-500">Set how often you want the automation to run.</p>

            <div className="space-y-2">
              <Label htmlFor="uploads-per-day">Uploads (per day)</Label>
              <Select
                value={uploadsPerDay}
                onValueChange={(value) => {
                  setUploadsPerDay(value)
                }}
              >
                <SelectTrigger id="uploads-per-day">
                  <SelectValue placeholder="Select uploads per day" />
                </SelectTrigger>
                <SelectContent>
                  {[...Array(6)].map((_, i) => (
                    <SelectItem key={i + 1} value={(i + 1).toString()}>
                      {i + 1}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Upload Times</Label>
              <div className="space-y-3">
                {uploadTimes.map((time: string, index: number) => {
                  return (
                    <div key={index} className="relative">
                      <input
                        type="time"
                        value={time || ""}
                        onChange={(e) => {
                          const newTimes = [...uploadTimes]
                          newTimes[index] = e.target.value
                          setUploadTimes(newTimes)
                        }}
                        className="w-full p-2 border rounded-md appearance-none dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        step="300"
                      />
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="text-sm text-gray-500">Your current timezone: {timezone}</div>

            <div className="flex justify-end gap-3 mt-6">
              <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSaveSchedule}>Update</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Campaign</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-gray-600 mb-4">
              Are you sure you want to delete "{campaignName || campaign.name}"? This action cannot be undone.
            </p>

            <DialogFooter className="flex justify-end gap-3 mt-6">
              <Button variant="outline" onClick={() => setIsDeleteModalOpen(false)} disabled={isDeleting}>
                No
              </Button>
              <Button variant="destructive" onClick={deleteCampaign} disabled={isDeleting}>
                {isDeleting ? "Deleting..." : "Yes, Delete"}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
