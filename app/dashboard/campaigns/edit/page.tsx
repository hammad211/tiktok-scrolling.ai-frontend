"use client"

import { useState, useEffect } from "react"
import { ArrowLeft, Clock, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Image from "next/image"
import { useRouter } from "next/navigation"

// Define types for our data
interface DemoVideo {
  id: string
  title: string
  thumbnail: string
  status: string
  createdAt: string
}

interface GeneratingVideo {
  id: string
  status: "generating" | "pending"
}

export default function CampaignPage() {
  // State for campaign data
  const [campaignName, setCampaignName] = useState("Campaign #3")
  const [nextVideoTime, setNextVideoTime] = useState("in about 23 hours")
  const [scheduledTimes, setScheduledTimes] = useState(["4:30 PM", "2:30 AM"])
  const [selectedAccount, setSelectedAccount] = useState("no-account")

  // State for videos
  const [demoVideos, setDemoVideos] = useState<DemoVideo[]>([])
  const [generatingVideos, setGeneratingVideos] = useState<GeneratingVideo[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // State for modal
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [uploadsPerDay, setUploadsPerDay] = useState("2")
  const [uploadTimes, setUploadTimes] = useState(["02:25 PM", "04:25 PM"])
  const [timezone, setTimezone] = useState("Asia/Karachi")
  const router = useRouter()
  const navigateToCreateCampaign = () => {
    router.push("/dashboard/campaigns")
  }

  // Base URL for API
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "https://api.example.com"

  // Fetch demo videos on component mount
  useEffect(() => {
    fetchDemos()
  }, [])

  // Function to fetch demo videos from API
  const fetchDemos = async () => {
    setIsLoading(true)
    setError(null)

    try {
      localStorage.removeItem("selectedImageId")
      const user = localStorage.getItem("user")
      const tokenuser = JSON.parse(user || "{}")
      const jwtToken = localStorage.getItem("jwtToken") || "{}"
      const res = await fetch(`${baseUrl}/get-all-demos-by-id/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          email: tokenuser?.user?.email,
        }),
      })

      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`)
      const data = await res.json()

      setDemoVideos(data.demos || [])
      // Clear the generatingVideos array since they should now be in demovideos
      setGeneratingVideos((prev) => prev.filter((video) => video.status === "generating" || video.status === "pending"))
    } catch (err) {
      console.error(`Error fetching demos`, err)
      setError("Error loading demos. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      {/* Navigation */}
      <div className="mb-6">
        <Button variant="ghost" className="flex items-center gap-2 text-gray-600 hover:text-gray-900" onClick={() => navigateToCreateCampaign()}>
          <ArrowLeft size={16} />
          <span>Back to campaigns</span>
        </Button>
      </div>

      {/* Campaign Header */}
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-2">
          <h1 className="text-3xl font-bold">{campaignName}</h1>
          <Button
            variant="ghost"
            className="text-blue-500 hover:text-blue-700"
            onClick={() => {
              /* Handle campaign name edit */
            }}
          >
            Edit
          </Button>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            className="bg-blue-500 text-white hover:bg-blue-600"
            onClick={() => setIsEditModalOpen(true)}
          >
            Edit details
          </Button>
          <Button variant="outline">Pause Campaign</Button>
          <Button variant="destructive">Delete Campaign</Button>
        </div>
      </div>

      {/* Campaign Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Next Video Card */}
        <Card className="p-6 relative">
          <div className="flex justify-between items-start">
            <p className="text-gray-500 mb-2">Next video</p>
            <Button
              variant="ghost"
              className="text-gray-500 absolute top-4 right-4"
              onClick={() => setIsEditModalOpen(true)}
            >
              Edit
            </Button>
          </div>
          <h2 className="text-2xl font-semibold text-center mb-4">{nextVideoTime}</h2>
          <div className="flex justify-center gap-4">
            {scheduledTimes.map((time, index) => (
              <div
                key={index}
                className={`px-4 py-2 rounded-md border ${index === 0 ? "" : "bg-blue-50 border-blue-200"}`}
              >
                {time}
              </div>
            ))}
          </div>
        </Card>

        {/* Auto-publishing Card */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Auto-publishing</h3>
          <RadioGroup defaultValue={selectedAccount} className="space-y-3">
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="no-account" id="no-account" />
              <Label htmlFor="no-account">No Account</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="searchthetrend" id="searchthetrend" />
              <Label htmlFor="searchthetrend" className="flex items-center gap-2">
                <span className="text-gray-500">—</span>
                @searchthetrend
              </Label>
            </div>
          </RadioGroup>
          <Button variant="ghost" className="text-blue-500 mt-4 pl-0">
            <Plus size={16} className="mr-1" />
            Add TikTok Account
          </Button>
        </Card>
      </div>

      {/* Video Gallery */}
      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Videos</h2>
        {isLoading ? (
          <div className="text-center py-8">Loading videos...</div>
        ) : error ? (
          <div className="text-center py-8 text-red-500">{error}</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {demoVideos.length === 0 ? (
              <div className="col-span-full text-center py-8 text-gray-500">No videos found</div>
            ) : (
              demoVideos.map((video) => (
                <Card key={video.id} className="overflow-hidden">
                  <div className="relative aspect-[9/16] bg-gray-100">
                    <Image
                      src={video.thumbnail || "/placeholder.svg?height=400&width=225"}
                      alt={video.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="p-3">
                    <p className="font-medium line-clamp-2">{video.title}</p>
                    <p className="text-sm text-gray-500 mt-1">{new Date(video.createdAt).toLocaleDateString()}</p>
                  </div>
                </Card>
              ))
            )}
            {generatingVideos.map((video) => (
              <Card key={video.id} className="overflow-hidden">
                <div className="relative aspect-[9/16] bg-gray-100 flex items-center justify-center">
                  <div className="text-center p-4">
                    <Clock className="mx-auto mb-2" />
                    <p>{video.status === "generating" ? "Generating..." : "Pending..."}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Edit Schedule Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Update Schedule</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <p className="text-gray-500">Set how often you want the automation to run</p>

            <div className="space-y-2">
              <Label htmlFor="uploads-per-day">Uploads (per day)</Label>
              <Select value={uploadsPerDay} onValueChange={setUploadsPerDay}>
                <SelectTrigger id="uploads-per-day">
                  <SelectValue placeholder="Select uploads per day" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1</SelectItem>
                  <SelectItem value="2">2</SelectItem>
                  <SelectItem value="3">3</SelectItem>
                  <SelectItem value="4">4</SelectItem>
                  <SelectItem value="5">5</SelectItem>
                  <SelectItem value="6">6</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Upload Times</Label>
              <div className="space-y-3">
                {uploadTimes.map((time, index) => (
                  <div key={index} className="relative">
                    <input
                      type="text"
                      value={time}
                      onChange={(e) => {
                        const newTimes = [...uploadTimes]
                        newTimes[index] = e.target.value
                        setUploadTimes(newTimes)
                      }}
                      className="w-full p-2 pr-10 border rounded-md"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400"
                    >
                      <Clock size={16} />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            <div className="text-sm text-gray-500">{timezone}</div>

            <div className="flex justify-end gap-3 mt-6">
              <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  // Handle update logic here
                  setIsEditModalOpen(false)
                }}
              >
                Update
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
