"use client"

import { useState, useEffect, useRef } from "react"
import { ArrowLeft, Plus, ChevronDown, X, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { useRouter } from "next/navigation"
import { Switch } from "@/components/ui/switch"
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

interface Campaign {
  id: string
  name: string
  status: string
  taskId?: string
  next_video_interval?: string[]
  url?: string
  api_type: boolean
  selected_tiktok_account?: number
  generated_videos?: {
    id: number
    status: string
    url: string
    file: string
    created_at: string
    duration: number
  }[]
  pagination?: {
    current_page: number
    page_size: number
    total_videos: number
    total_pages: number
    has_next: boolean
    has_previous: boolean
  }
}

interface UploadedVideo {
  id: number
  url: string
  file?: string
  created_at?: string
  selected?: boolean
}

interface AIAvatar {
  id: number
  url: string
  file?: string
  created_at?: string
  duration?: number
  selected?: boolean
}

interface DefaultAvatar {
  id: number
  url: string
  file?: string
  created_at?: string
  selected?: boolean
}

interface ProductDemo {
  id: number
  url: string
  file?: string
  created_at?: string
  selected?: boolean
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

// Add TikTok rate limiting constants
const TIKTOK_MIN_INTERVAL_HOURS = 2 // Minimum 2 hours between uploads
const TIKTOK_MAX_UPLOADS_PER_DAY = 6 // Maximum 6 uploads per day

// Helper function to add hours to a time string
const addHoursToTime = (timeStr: string, hours: number): string => {
  if (!timeStr) return ""
  const [hoursStr, minutesStr] = timeStr.split(":")
  const currentHours = parseInt(hoursStr, 10)
  const minutes = parseInt(minutesStr, 10)

  let newHours = currentHours + hours
  while (newHours >= 24) {
    newHours -= 24
  }

  return `${newHours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`
}

// Helper function to calculate time difference in hours
const getTimeDifferenceInHours = (time1: string, time2: string): number => {
  if (!time1 || !time2) return 0

  const [hours1, minutes1] = time1.split(":").map(Number)
  const [hours2, minutes2] = time2.split(":").map(Number)

  let diffHours = hours2 - hours1
  let diffMinutes = minutes2 - minutes1

  if (diffMinutes < 0) {
    diffHours -= 1
    diffMinutes += 60
  }

  if (diffHours < 0) {
    diffHours += 24
  }

  return diffHours + diffMinutes / 60
}

// Helper function to automatically calculate upload times with 2-hour intervals
const calculateUploadTimes = (firstTime: string, count: number): string[] => {
  if (!firstTime || count <= 0) return []

  const times: string[] = []
  for (let i = 0; i < count; i++) {
    const calculatedTime = addHoursToTime(firstTime, i * TIKTOK_MIN_INTERVAL_HOURS)
    times.push(calculatedTime)
  }

  return times
}

// Helper function to validate and adjust upload times based on TikTok rate limits
const validateAndAdjustUploadTimes = (times: string[], uploadsPerDay: number): string[] => {
  if (uploadsPerDay <= 1) {
    return times // No restrictions for 1 upload per day
  }

  if (uploadsPerDay > TIKTOK_MAX_UPLOADS_PER_DAY) {
    // Limit to maximum allowed uploads
    return times.slice(0, TIKTOK_MAX_UPLOADS_PER_DAY)
  }

  const validTimes = times.filter(time => time && time.match(/^\d{2}:\d{2}$/))

  if (validTimes.length === 0) {
    // If no valid times, generate default times with 2-hour intervals starting at 9 AM
    return calculateUploadTimes("09:00", uploadsPerDay)
  }

  // If first time is set, calculate other times automatically
  if (validTimes.length === 1) {
    return calculateUploadTimes(validTimes[0], uploadsPerDay)
  }

  // Check if times meet minimum interval requirements
  const sortedTimes = [...validTimes].sort()
  let needsAdjustment = false

  for (let i = 1; i < sortedTimes.length; i++) {
    const interval = getTimeDifferenceInHours(sortedTimes[i - 1], sortedTimes[i])
    if (interval < TIKTOK_MIN_INTERVAL_HOURS) {
      needsAdjustment = true
      break
    }
  }

  if (needsAdjustment) {
    // Adjust times to maintain minimum intervals starting from the first valid time
    const adjustedTimes: string[] = []
    let baseTime = sortedTimes[0] || "09:00"

    for (let i = 0; i < uploadsPerDay; i++) {
      adjustedTimes.push(addHoursToTime(baseTime, i * TIKTOK_MIN_INTERVAL_HOURS))
    }

    return adjustedTimes
  }

  return validTimes
}

export default function CampaignPage() {
  const initializedRef = useRef(false)
  const justInitializedRef = useRef(false)
  const [campaign, setCampaign] = useState<Campaign>(() => {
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
  const [scheduleValidationWarning, setScheduleValidationWarning] = useState<string>("")

  // Add state for delete confirmation modal
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false)
  const [isDeleting, setIsDeleting] = useState<boolean>(false)

  // Add state for UGC Videos modal
  const [isUGCModalOpen, setIsUGCModalOpen] = useState<boolean>(false)
  const [uploadedVideos, setUploadedVideos] = useState<UploadedVideo[]>([])
  const [aiAvatars, setAiAvatars] = useState<AIAvatar[]>([])
  const [defaultAvatars, setDefaultAvatars] = useState<DefaultAvatar[]>([])
  const [selectedVideos, setSelectedVideos] = useState<Set<string>>(new Set())
  const [ugcLoading, setUgcLoading] = useState<boolean>(false)
  const [ugcSaving, setUgcSaving] = useState<boolean>(false)
  const [ugcGenerating, setUgcGenerating] = useState<boolean>(false)

  // Add state for Product Demos modal
  const [isDemosModalOpen, setIsDemosModalOpen] = useState<boolean>(false)
  const [productDemos, setProductDemos] = useState<ProductDemo[]>([])
  const [selectedDemos, setSelectedDemos] = useState<Set<string>>(new Set())
  const [demosLoading, setDemosLoading] = useState<boolean>(false)
  const [demosSaving, setDemosSaving] = useState<boolean>(false)
  const [demosGenerating, setDemosGenerating] = useState<boolean>(false)

  // Add state for Hooks modal
  const [isHooksModalOpen, setIsHooksModalOpen] = useState<boolean>(false)
  const [hooks, setHooks] = useState<(string | { id: number, text: string, created_at: string, source: string })[]>([
    "bruh i just found out how to actually sleep through the night without waking up every hour",
    "oops am i the only one who didn't know how to get a good night's sleep until now?",
    "ofc i just found the secret to actually getting quality sleep after struggling for years",
    "when your friend finally spills how they get such good sleep every night",
    "if you're always waking up tired i have the best hack for you",
    "i just found the best life hack for consistently getting quality sleep",
    "if you're trying to actually get decent sleep this year you need this",
    "me yapping about how y'all need to stop settling for restless sleep...",
    "bruh just found this out AFTER spending hundreds on sleep aids that didn't work"
  ])
  const [newHook, setNewHook] = useState<string>("")

  // Add state for TikTok Captions modal
  const [isCaptionsModalOpen, setIsCaptionsModalOpen] = useState<boolean>(false)
  const [captions, setCaptions] = useState<string[]>([])
  const [newCaption, setNewCaption] = useState<string>("")

  // Add state for Sounds modal
  const [isSoundsModalOpen, setIsSoundsModalOpen] = useState<boolean>(false)
  const [soundModalTab, setSoundModalTab] = useState<"templates" | "uploaded">("templates")
  const [selectedSounds, setSelectedSounds] = useState<Set<string>>(new Set())
  const [selectedSoundNames, setSelectedSoundNames] = useState<Set<string>>(new Set())
  const [uploadedSounds, setUploadedSounds] = useState<Array<{ id: string; name: string; file: File; audio_file?: string; isUploading?: boolean }>>([])
  const [userAudioFiles, setUserAudioFiles] = useState<Array<{ id: number; name: string; audio_file: string; audio_url: string; file_size: number; duration: number; created_at: string; updated_at: string }>>([])
  const [tiktokSounds, setTiktokSounds] = useState<Array<{ id: number; name: string; audio_file: string; image: string; created_at: string; updated_at: string }>>([])
  const [isLoadingTiktokSounds, setIsLoadingTiktokSounds] = useState(false)
  const [isLoadingUserAudio, setIsLoadingUserAudio] = useState(false)
  const [editingSoundId, setEditingSoundId] = useState<string | null>(null)
  const [editingSoundName, setEditingSoundName] = useState<string>("")
  const [currentlyPlaying, setCurrentlyPlaying] = useState<string | null>(null)
  const [audioElements, setAudioElements] = useState<{ [key: string]: HTMLAudioElement }>({})
  const [isUpdatingAudio, setIsUpdatingAudio] = useState<string | null>(null)
  const [isAudioLoader, setIsAudioLoader] = useState<string | "">("")

  const [connectedAccounts, setConnectedAccounts] = useState<any[]>([])
  const [publishNow, setPublishNow] = useState(campaign.api_type)
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize] = useState(8)
  const [totalVideos, setTotalVideos] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [hasNext, setHasNext] = useState(false)
  const [hasPrevious, setHasPrevious] = useState(false)

  const router = useRouter()
  const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL
  const user = localStorage.getItem("user")
  const jwtToken = localStorage.getItem("jwtToken")

  const navigateToCreateCampaign = () => {
    router.push("/dashboard/campaigns")
  }

  const handlePageChange = async (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      await fetchCampaign(newPage)
    }
  }

  const fetchCampaign = async (page: number = currentPage) => {
    try {
      const res = await fetch(`${baseUrl}/get-campaign-by-id/${campaign.id}/?page=${page}&page_size=${pageSize}`, {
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

      // Update pagination state
      if (data.pagination) {
        setCurrentPage(data.pagination.current_page)
        setTotalVideos(data.pagination.total_videos)
        setTotalPages(data.pagination.total_pages)
        setHasNext(data.pagination.has_next)
        setHasPrevious(data.pagination.has_previous)
      }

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
          const updatedCampaign = await fetchCampaign(currentPage)

          if (updatedCampaign) {
            // Update localStorage with the latest campaign data
            localStorage.setItem("selectedCampaign", JSON.stringify(updatedCampaign))

            // Stop polling as we've reached a final state
            stopPolling()
          }
        } else {
          // Just update the status
          setCampaign((prev: Campaign) => ({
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
      if (demoPollingIntervalRef.current) {
        clearInterval(demoPollingIntervalRef.current)
      }
      if (ugcPollingIntervalRef.current) {
        clearInterval(ugcPollingIntervalRef.current)
      }
    }
  }, [])

  useEffect(() => {
    fetchCampaign(1)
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

      // Apply TikTok rate limiting logic
      const validatedTimes = validateAndAdjustUploadTimes(newTimesArray, newCount)
      return validatedTimes
    })
  }, [uploadsPerDay, isEditModalOpen])


  useEffect(() => {
    fetchDemos()
    // NOTE: If fetchDemos uses state setters/other functions that change, 
    // it needs to be in the dependency array here, too.
}, []);

  useEffect(() => {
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
  }, [campaign.next_video_interval, setNextVideoTime, convertTo24HourFormat])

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
      // setGeneratingVideos((prev) => prev.filter((video) => video.status === "generating" || video.status === "pending"))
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
      const uploadsCount = Number.parseInt(uploadsPerDay, 10) || 1

      // Apply TikTok rate limiting validation before saving
      const validatedUploadTimes = validateAndAdjustUploadTimes(uploadTimes, uploadsCount)
      const validUploadTimes = validatedUploadTimes.filter((time) => time && time.match(/^\d{2}:\d{2}$/))

      // Check if validation changed the times (indicating rate limit violations)
      const timesChanged = JSON.stringify(validUploadTimes) !== JSON.stringify(uploadTimes.filter((time) => time && time.match(/^\d{2}:\d{2}$/)))

      if (timesChanged && uploadsCount > 1) {
        // Update the UI to show the adjusted times
        setUploadTimes(validatedUploadTimes)
        setScheduleValidationWarning("Times have been adjusted to comply with TikTok's rate limiting (minimum 2-hour intervals).")
        return // Don't save yet, let user see the adjusted times
      } else {
        setScheduleValidationWarning("")
      }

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
      fetchCampaign(currentPage)
      setScheduledTimes(responseData.next_video_interval || [])
      setUploadTimes(responseData.next_video_interval || [])
      setIsEditModalOpen(false)
      setScheduleValidationWarning("")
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
        fetchCampaign(currentPage)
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

  const handleTiktokAPiType = async () => {
    try {
      const jwtToken = localStorage.getItem("jwtToken") || "";

      // Compute the new api_type (toggle)
      const newApiType = !publishNow;

      // Update backend
      await fetch(`${baseUrl}/update-campaign/${campaign.id}/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          api_type: newApiType,
        }),
      });

      const selectedCampaignRaw = localStorage.getItem("selectedCampaign");
      if (selectedCampaignRaw) {
        const selectedCampaign = JSON.parse(selectedCampaignRaw);

        if (selectedCampaign.id === campaign.id) {
          selectedCampaign.api_type = newApiType;
          localStorage.setItem("selectedCampaign", JSON.stringify(selectedCampaign));
        }
      }

      console.log("api_type updated to:", newApiType);
    } catch (error) {
      console.error("Error updating selected account:", error);
    }
  };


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

        // Set selected account based on campaign's selected_tiktok_account
        if (campaign?.selected_tiktok_account) {
          setSelectedAccount(campaign.selected_tiktok_account.toString())
        } else {
          setSelectedAccount("no-account")
        }
      } catch {
        setConnectedAccounts([])
        setSelectedAccount("no-account")
      }
    }
    fetchAccounts()
  }, [baseUrl, campaign?.selected_tiktok_account])

  // Add useEffect for sound modal
  useEffect(() => {
    if (isSoundsModalOpen) {
      // fetchCampaignSounds() is called when modal opens, no need to call it here
    } else {
      // Stop all audio when modal closes
      stopAllAudio()
    }
  }, [isSoundsModalOpen, baseUrl])

  useEffect(() => {
    if (isSoundsModalOpen && soundModalTab === "uploaded") {
      // Data is already loaded from fetchCampaignSounds, no need to fetch again
    }
  }, [soundModalTab, isSoundsModalOpen, baseUrl])

  // Add UGC Modal functions
  const fetchCampaignVideos = async () => {
    setUgcLoading(true)
    try {
      const res = await fetch(`${baseUrl}/get-campaign-videos/${campaign.id}/`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
      })

      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`)
      const data = await res.json()

      // Set uploaded videos with selection status
      setUploadedVideos(data.uploaded_videos?.videos || [])

      // Set UGC videos with selection status  
      setAiAvatars(data.ugc_videos?.videos || [])

      // Set default avatars with selection status
      setDefaultAvatars(data.default_avatars?.avatars || [])

      // Pre-select videos based on API response
      const preSelectedVideos = new Set<string>()

      // Add selected uploaded videos
      data.uploaded_videos?.videos?.forEach((video: UploadedVideo) => {
        if (video.selected) {
          preSelectedVideos.add(`uploaded-${video.id}`)
        }
      })

      // Add selected UGC videos
      data.ugc_videos?.videos?.forEach((video: AIAvatar) => {
        if (video.selected) {
          preSelectedVideos.add(`ugc-${video.id}`)
        }
      })

      // Add selected default avatars
      data.default_avatars?.avatars?.forEach((avatar: DefaultAvatar) => {
        if (avatar.selected) {
          preSelectedVideos.add(`default-${avatar.id}`)
        }
      })

      setSelectedVideos(preSelectedVideos)

    } catch (err) {
      console.error("Error fetching campaign videos", err)
      setUploadedVideos([])
      setAiAvatars([])
      setDefaultAvatars([])
      setSelectedVideos(new Set())
    } finally {
      setUgcLoading(false)
    }
  }

  const handleVideoSelect = (videoId: string, videoType: 'uploaded' | 'ugc' | 'default') => {
    const prefixedId = `${videoType}-${videoId}`
    setSelectedVideos(prev => {
      const newSelected = new Set(prev)
      if (newSelected.has(prefixedId)) {
        newSelected.delete(prefixedId)
      } else {
        newSelected.add(prefixedId)
      }
      return newSelected
    })
  }

  const handleUGCModalOpen = () => {
    setIsUGCModalOpen(true)
    fetchCampaignVideos()
  }

  // UGC generation polling mechanism
  const ugcPollingIntervalRef = useRef<NodeJS.Timeout | null>(null)

  const startUGCGenerationPolling = () => {
    // Clear any existing UGC polling interval
    if (ugcPollingIntervalRef.current) {
      clearInterval(ugcPollingIntervalRef.current)
    }

    // Set up new polling interval for UGC generation
    ugcPollingIntervalRef.current = setInterval(async () => {
      try {
        const updatedCampaign = await fetchCampaign(currentPage)

        // Check if campaign has a video URL (generation completed)
        if (updatedCampaign && updatedCampaign.url) {
          setUgcGenerating(false)
          stopUGCGenerationPolling()
        }
        // If campaign status is no longer PENDING, stop polling
        else if (updatedCampaign && updatedCampaign.status !== "PENDING") {
          setUgcGenerating(false)
          stopUGCGenerationPolling()
        }
      } catch (error) {
        console.error("Error checking UGC generation status:", error)
        // Stop polling on error after a reasonable time
        setTimeout(() => {
          setUgcGenerating(false)
          stopUGCGenerationPolling()
        }, 30000) // Stop after 30 seconds if there's an error
      }
    }, 5000) // Poll every 5 seconds
  }

  const stopUGCGenerationPolling = () => {
    if (ugcPollingIntervalRef.current) {
      clearInterval(ugcPollingIntervalRef.current)
      ugcPollingIntervalRef.current = null
    }
  }

  const handleSaveUGCVideos = async () => {
    try {
      setUgcSaving(true)
      const jwtToken = localStorage.getItem("jwtToken")
      const selectedVideosArray = Array.from(selectedVideos)

      // Separate videos by type based on prefixed IDs
      const ugcVideoIds = aiAvatars
        .filter(video => selectedVideosArray.includes(`ugc-${video.id}`))
        .map(video => video.id)

      const uploadedVideoIds = uploadedVideos
        .filter(video => selectedVideosArray.includes(`uploaded-${video.id}`))
        .map(video => video.id)

      const defaultAvatarIds = defaultAvatars
        .filter(avatar => selectedVideosArray.includes(`default-${avatar.id}`))
        .map(avatar => avatar.id)

      // Save all selected videos in a single API call
      const res = await fetch(`${baseUrl}/update-uploaded-video-campaign/${campaign.id}/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          ugcVideoIds: ugcVideoIds,
          uploadedVideoIds: uploadedVideoIds,
          defaultAvatarIds: defaultAvatarIds
        }),
      })

      if (!res.ok) {
        throw new Error(`Failed to save campaign videos: ${res.status}`)
      }

      const responseData = await res.json()
      console.log("Campaign videos saved successfully:", responseData.message)
      console.log("Updated video arrays:", responseData.updated_video_arrays)

      // Check if the update was successful
      if (responseData.status === "updated") {
        // Close modal since update was successful
        setIsUGCModalOpen(false)

        // Refresh campaign data to reflect changes
        await fetchCampaign(currentPage)
      } else {
        // Handle other status responses if needed
        console.log("Unexpected response status:", responseData.status)
        setIsUGCModalOpen(false)
      }

    } catch (err) {
      console.error("Error saving campaign videos:", err)
      setUgcSaving(false)
      // You can add user notification here if needed
    } finally {
      setUgcSaving(false)
    }
  }

  // Add Product Demos modal functions
  const fetchProductDemos = async () => {
    setDemosLoading(true)
    try {
      const res = await fetch(`${baseUrl}/get-campaign-demo-videos/${campaign.id}/`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
      })

      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`)
      const data = await res.json()

      // Set demo videos with selection status
      setProductDemos(data.demo_videos?.videos || [])

      // Pre-select demos based on API response
      const preSelectedDemos = new Set<string>()

      // Add selected demo videos
      data.demo_videos?.videos?.forEach((demo: ProductDemo) => {
        if (demo.selected) {
          preSelectedDemos.add(demo.id.toString())
        }
      })

      setSelectedDemos(preSelectedDemos)

    } catch (err) {
      console.error("Error fetching campaign demo videos", err)
      setProductDemos([])
      setSelectedDemos(new Set())
    } finally {
      setDemosLoading(false)
    }
  }

  const handleDemoSelect = (demoId: string) => {
    setSelectedDemos(prev => {
      const newSelected = new Set(prev)
      if (newSelected.has(demoId)) {
        newSelected.delete(demoId)
      } else {
        newSelected.add(demoId)
      }
      return newSelected
    })
  }

  const handleDemosModalOpen = () => {
    setIsDemosModalOpen(true)
    fetchProductDemos()
  }

  // Demo generation polling mechanism
  const demoPollingIntervalRef = useRef<NodeJS.Timeout | null>(null)

  const startDemoGenerationPolling = () => {
    // Clear any existing demo polling interval
    if (demoPollingIntervalRef.current) {
      clearInterval(demoPollingIntervalRef.current)
    }

    // Set up new polling interval for demo generation
    demoPollingIntervalRef.current = setInterval(async () => {
      try {
        const updatedCampaign = await fetchCampaign(currentPage)

        // Check if campaign has a video URL (generation completed)
        if (updatedCampaign && updatedCampaign.url) {
          setDemosGenerating(false)
          stopDemoGenerationPolling()
        }
        // If campaign status is no longer PENDING, stop polling
        else if (updatedCampaign && updatedCampaign.status !== "PENDING") {
          setDemosGenerating(false)
          stopDemoGenerationPolling()
        }
      } catch (error) {
        console.error("Error checking demo generation status:", error)
        // Stop polling on error after a reasonable time
        setTimeout(() => {
          setDemosGenerating(false)
          stopDemoGenerationPolling()
        }, 30000) // Stop after 30 seconds if there's an error
      }
    }, 5000) // Poll every 5 seconds
  }

  const stopDemoGenerationPolling = () => {
    if (demoPollingIntervalRef.current) {
      clearInterval(demoPollingIntervalRef.current)
      demoPollingIntervalRef.current = null
    }
  }

  const handleSaveProductDemos = async () => {
    try {
      setDemosSaving(true)
      const jwtToken = localStorage.getItem("jwtToken")
      const selectedDemoArray = Array.from(selectedDemos).map(id => parseInt(id))

      // Save all selected demos in a single API call
      const res = await fetch(`${baseUrl}/update-demo-campaign/${campaign.id}/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          demoVideoIds: selectedDemoArray
        }),
      })

      if (!res.ok) {
        throw new Error(`Failed to save demo videos: ${res.status}`)
      }

      const responseData = await res.json()
      console.log("Demo videos response:", responseData.message)

      if (responseData.status === "processing") {
        console.log("Demo video processing started with task ID:", responseData.task_id)
        console.log("Updated demo video arrays:", responseData.updated_video_arrays)

        // Show generating state and close modal
        setDemosGenerating(true)
        setIsDemosModalOpen(false)

        // Start polling for campaign status updates
        startDemoGenerationPolling()

      } else if (responseData.status === "updated") {
        console.log("Demo videos updated successfully:", responseData.updated_video_arrays)

        // Close modal since update was successful
        setIsDemosModalOpen(false)

      } else if (responseData.status === "no_change") {
        console.log("Demo videos already used in campaign:", responseData.demo_video_ids)

        // Close modal without generating state since no processing needed
        setIsDemosModalOpen(false)
      }

    } catch (err) {
      console.error("Error saving demo videos:", err)
      setDemosSaving(false)
      // You can add user notification here if needed
    } finally {
      setDemosSaving(false)
    }
  }

  // Add Hooks modal functions
  const fetchCampaignHooks = async () => {
    try {
      const jwtToken = localStorage.getItem("jwtToken")
      const res = await fetch(`${baseUrl}/get-campaign-hooks/${campaign.id}/`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
      })

      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`)
      const data = await res.json()
      setHooks(data.hooks || [])
    } catch (err) {
      console.error("Error fetching campaign hooks", err)
      // Keep the existing sample hooks if API fails
      setHooks([
        "bruh i just found out how to actually sleep through the night without waking up every hour",
        "oops am i the only one who didn't know how to get a good night's sleep until now?",
        "ofc i just found the secret to actually getting quality sleep after struggling for years",
        "when your friend finally spills how they get such good sleep every night",
        "if you're always waking up tired i have the best hack for you",
        "i just found the best life hack for consistently getting quality sleep",
        "if you're trying to actually get decent sleep this year you need this",
        "me yapping about how y'all need to stop settling for restless sleep...",
        "bruh just found this out AFTER spending hundreds on sleep aids that didn't work"
      ])
    }
  }

  const handleHooksModalOpen = () => {
    setIsHooksModalOpen(true)
    fetchCampaignHooks()
  }

  const handleAddHook = () => {
    if (newHook.trim()) {
      setHooks(prev => [...prev, newHook.trim()])
      setNewHook("")
    }
  }

  const handleDeleteHook = (index: number) => {
    setHooks(prev => prev.filter((_, i) => i !== index))
  }

  const handleSaveHooks = async () => {
    try {
      const jwtToken = localStorage.getItem("jwtToken")

      // Convert hooks to strings for API
      const hookTexts = hooks.map(hook => typeof hook === 'string' ? hook : hook.text)

      const res = await fetch(`${baseUrl}/update-campaign-hooks/${campaign.id}/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          hooks: hookTexts
        }),
      })

      if (!res.ok) {
        const errorData = await res.json()
        throw new Error(errorData.error || "Failed to save hooks")
      }

      const responseData = await res.json()
      console.log("Campaign hooks saved successfully:", responseData.message)
      console.log("Total hooks:", responseData.total_hooks)

      setIsHooksModalOpen(false)
    } catch (err) {
      console.error("Error saving hooks:", err)
      setError(err instanceof Error ? err.message : "Failed to save hooks. Please try again.")
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleAddHook()
    }
  }

  // Add TikTok Captions modal functions
  const fetchCampaignCaptions = async () => {
    try {
      const jwtToken = localStorage.getItem("jwtToken")
      const res = await fetch(`${baseUrl}/get-campaign-captions/${campaign.id}/`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
      })

      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`)
      const data = await res.json()
      setCaptions(data.captions || [])
    } catch (err) {
      console.error("Error fetching campaign captions", err)
      setCaptions([])
    }
  }

  const handleCaptionsModalOpen = () => {
    setIsCaptionsModalOpen(true)
    fetchCampaignCaptions()
  }

  const handleAddCaption = () => {
    if (newCaption.trim()) {
      setCaptions(prev => [...prev, newCaption.trim()])
      setNewCaption("")
    }
  }

  const handleDeleteCaption = async (index: number) => {
    const captionToDelete = captions[index]

    try {
      const jwtToken = localStorage.getItem("jwtToken")
      const res = await fetch(`${baseUrl}/delete-campaign-caption/${campaign.id}/`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          caption: captionToDelete
        }),
      })

      if (!res.ok) {
        throw new Error(`Failed to delete caption: ${res.status}`)
      }

      // Only remove from UI if API call succeeds
      setCaptions(prev => prev.filter((_, i) => i !== index))
      console.log("Caption deleted successfully:", captionToDelete)
    } catch (err) {
      console.error("Error deleting caption:", err)
      // You can add user notification here if needed
    }
  }

  const handleSaveCaptions = async () => {
    try {
      const jwtToken = localStorage.getItem("jwtToken")

      // Save each caption individually using the API format
      for (const caption of captions) {
        const res = await fetch(`${baseUrl}/update-campaign-caption/${campaign.id}/`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${jwtToken}`,
          },
          body: JSON.stringify({
            caption: caption
          }),
        })

        if (!res.ok) {
          throw new Error(`Failed to save caption: ${res.status}`)
        }
      }

      console.log("Captions saved successfully:", captions)
      setIsCaptionsModalOpen(false)
    } catch (err) {
      console.error("Error saving captions:", err)
      // You can add user notification here if needed
    }
  }

  const handleCaptionKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleAddCaption()
    }
  }

  const handleAddSampleCaptions = () => {
    const sampleCaptions = [
      "#fyp #sleeptips #lifehack",
      "#sleepbetter #nightroutine #wellness",
      "#insomniahelp #sleephacks #selfcare"
    ]
    setCaptions(prev => [...prev, ...sampleCaptions])
  }

  // Add Sounds modal functions
  const handleSoundsModalOpen = () => {
    setIsSoundsModalOpen(true)
    fetchCampaignSounds()
  }

  const fetchCampaignSounds = async () => {
    try {
      const jwtToken = localStorage.getItem("jwtToken")
      const response = await fetch(`${baseUrl}/get-campaign-sounds/${campaign.id}/`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
      })

      if (!response.ok) {
        throw new Error(`Failed to fetch campaign sounds: ${response.status}`)
      }

      const data = await response.json()

      // Set TikTok sounds with selection status
      setTiktokSounds(data.tiktok_sounds?.sounds || [])

      // Set user audio files with selection status
      setUserAudioFiles(data.user_audios?.audios || [])

      // Auto-select previously selected sounds
      const selectedSoundIds = new Set<string>()
      const selectedSoundNames = new Set<string>()

      // Add selected TikTok sound IDs
      if (data.selected_sound_ids?.tiktok_sound_ids) {
        data.selected_sound_ids.tiktok_sound_ids.forEach((id: number) => {
          selectedSoundIds.add(`tiktok-${id}`)
        })
      }

      // Add selected user audio IDs
      if (data.selected_sound_ids?.user_audio_ids) {
        data.selected_sound_ids.user_audio_ids.forEach((id: number) => {
          selectedSoundIds.add(`server-${id}`)
        })
      }

      // Add sound names for selected items
      data.tiktok_sounds?.sounds?.forEach((sound: any) => {
        if (sound.selected) {
          selectedSoundNames.add(sound.name)
        }
      })

      data.user_audios?.audios?.forEach((audio: any) => {
        if (audio.selected) {
          selectedSoundNames.add(audio.name)
        }
      })

      // Preserve any existing selections that might have been made by the user
      setSelectedSounds(prev => {
        const newSet = new Set(selectedSoundIds)
        // Keep any existing selections that are not in the API response
        prev.forEach(id => {
          if (!selectedSoundIds.has(id)) {
            newSet.add(id)
          }
        })
        return newSet
      })

      setSelectedSoundNames(prev => {
        const newSet = new Set(selectedSoundNames)
        // Keep any existing selections that are not in the API response
        prev.forEach(name => {
          if (!selectedSoundNames.has(name)) {
            newSet.add(name)
          }
        })
        return newSet
      })

      console.log("Fetched campaign sounds and set selections:", {
        tiktokSounds: data.tiktok_sounds?.sounds?.length || 0,
        userAudios: data.user_audios?.audios?.length || 0,
        selectedIds: Array.from(selectedSoundIds),
        selectedNames: Array.from(selectedSoundNames)
      })

    } catch (error) {
      console.error("Error fetching campaign sounds:", error)
      // Fallback to original behavior if API fails
      fetchTiktokSounds()
      if (soundModalTab === "uploaded") {
        fetchUserAudioFiles()
      }
    }
  }

  const handleAudioUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (files && files.length > 0) {
      const file = files[0]

      // Check if file is an audio file
      if (!file.type.startsWith('audio/')) {
        console.error('Please select an audio file')
        return
      }

      // Create a unique ID for the uploaded sound
      const tempId = `uploaded-${Date.now()}`
      const newSound = {
        id: tempId,
        name: file.name,
        file: file,
        isUploading: true
      }

      // Add to list with loading state
      setUploadedSounds(prev => [...prev, newSound])

      try {
        const userRaw = localStorage.getItem("user")
        const tokenUser = userRaw ? JSON.parse(userRaw) : {}
        const jwtToken = localStorage.getItem("jwtToken") || ""

        const formData = new FormData()
        formData.append('email', tokenUser?.user?.email || '')
        formData.append('name', file.name)
        formData.append('audio_file', file)

        const response = await fetch(`${baseUrl}/upload-user-audio/`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${jwtToken}`,
          },
          body: formData
        })

        if (response.ok) {
          const data = await response.json()

          // Remove the uploaded file from uploadedSounds since it will be in userAudioFiles
          setUploadedSounds(prev => prev.filter(sound => sound.id !== tempId))

          // Refresh the user audio files list from server
          await fetchUserAudioFiles()

          console.log('Audio file uploaded successfully!')
        } else {
          const errorData = await response.json()
          console.error("Failed to upload audio:", errorData)

          // Remove the failed upload
          setUploadedSounds(prev => prev.filter(sound => sound.id !== tempId))
          console.error(errorData.error || 'Failed to upload audio file')
        }
      } catch (error) {
        console.error("Error uploading audio:", error)

        // Remove the failed upload
        setUploadedSounds(prev => prev.filter(sound => sound.id !== tempId))
        console.error('Network error occurred while uploading')
      }
    }
  }

  const handleDeleteSound = async (soundId: string) => {
    // Check if deleting a server-side audio file
    if (soundId.startsWith('server-')) {
      const audioId = soundId.replace('server-', '')

      try {
        const userRaw = localStorage.getItem("user")
        const tokenUser = userRaw ? JSON.parse(userRaw) : {}
        const jwtToken = localStorage.getItem("jwtToken") || ""

        const response = await fetch(`${baseUrl}/delete/${audioId}/`, {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${jwtToken}`,
          },
        })

        if (response.ok) {
          const data = await response.json()

          // Clear selection if the deleted file was selected
          if (selectedSounds.has(soundId)) {
            setSelectedSounds(prev => {
              const newSet = new Set(prev)
              newSet.delete(soundId)
              return newSet
            })
            setSelectedSoundNames(prev => {
              const newSet = new Set(prev)
              // Remove the name if it exists
              return newSet
            })
          }

          // Refresh the user audio files list from server
          await fetchUserAudioFiles()

          console.log('Audio file deleted successfully!')
        } else {
          const errorData = await response.json()
          console.error("Failed to delete audio:", errorData)
          console.error(errorData.error || 'Failed to delete audio file')
        }
      } catch (error) {
        console.error("Error deleting audio:", error)
        console.error('Network error occurred while deleting')
      }
    } else {
      // Handle local uploaded sounds (existing functionality)
      setUploadedSounds(prev => prev.filter(sound => sound.id !== soundId))

      // Clear selection if the deleted file was selected
      if (selectedSounds.has(soundId)) {
        setSelectedSounds(prev => {
          const newSet = new Set(prev)
          newSet.delete(soundId)
          return newSet
        })
        setSelectedSoundNames(prev => {
          const newSet = new Set(prev)
          // Remove the name if it exists
          return newSet
        })
      }

      console.log('Audio file deleted successfully!')
    }
  }

  const handleEditSound = (soundId: string, currentName: string) => {
    setEditingSoundId(soundId)
    setEditingSoundName(currentName)
  }

  const handleSaveEdit = async () => {
    if (editingSoundName.trim() === '') {
      console.error('Audio name cannot be empty')
      return
    }

    // Check if editing a server-side audio file
    if (editingSoundId && editingSoundId.startsWith('server-')) {
      const audioId = editingSoundId.replace('server-', '')
      setIsUpdatingAudio(editingSoundId)

      try {
        const userRaw = localStorage.getItem("user")
        const tokenUser = userRaw ? JSON.parse(userRaw) : {}
        const jwtToken = localStorage.getItem("jwtToken") || ""

        const response = await fetch(`${baseUrl}/update/${audioId}/`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${jwtToken}`,
          },
          body: JSON.stringify({
            name: editingSoundName.trim()
          })
        })

        if (response.ok) {
          const data = await response.json()

          // Update selected sound name if it's the same file
          if (selectedSounds.has(editingSoundId)) {
            setSelectedSoundNames(prev => {
              const newSet = new Set(prev)
              // Update the name if it exists
              return newSet
            })
          }

          // Clear editing state immediately
          setEditingSoundId(null)
          setEditingSoundName("")
          setIsUpdatingAudio(null)

          // Refresh the user audio files list from server
          await fetchUserAudioFiles()

          // Show success notification
          console.log('Audio name updated successfully!')
        } else {
          const errorData = await response.json()
          console.error("Failed to update audio:", errorData)
          console.error(errorData.error || 'Failed to update audio name')
          setIsUpdatingAudio(null)
        }
      } catch (error) {
        console.error("Error updating audio:", error)
        console.error('Network error occurred while updating')
        setIsUpdatingAudio(null)
      }
    } else {
      // Handle local uploaded sounds (existing functionality)
      setUploadedSounds(prev => prev.map(sound =>
        sound.id === editingSoundId
          ? { ...sound, name: editingSoundName.trim() }
          : sound
      ))

      setEditingSoundId(null)
      setEditingSoundName("")
      console.log('Audio name updated successfully!')
    }
  }

  const handleCancelEdit = () => {
    setEditingSoundId(null)
    setEditingSoundName("")
  }

  const playAudio = (soundId: string, audioUrl: string) => {
    try {
      // Stop any currently playing audio
      setIsAudioLoader(soundId)
      if (currentlyPlaying && currentlyPlaying !== soundId) {
        const currentAudio = audioElements[currentlyPlaying]
        if (currentAudio) {
          currentAudio.pause()
          currentAudio.currentTime = 0
        }
      }

      let audio = audioElements[soundId]

      if (!audio) {
        audio = new Audio(`${baseUrl}/${audioUrl}`)
        audio.loop = true // Enable repeat playback
        audio.preload = 'metadata'

        // Store the audio element
        setAudioElements(prev => ({
          ...prev,
          [soundId]: audio
        }))
      }

      if (currentlyPlaying === soundId) {
        // Pause if currently playing
        audio.pause()
        setIsAudioLoader("")
        setCurrentlyPlaying(null)
      } else {
        // Play the audio
        audio.play().then(() => {
          setCurrentlyPlaying(soundId)
          setIsAudioLoader("")
        }).catch(error => {
          console.error("Error playing audio:", error)
          setIsAudioLoader("")
          console.error('Failed to play audio')
        })
      }
    } catch (error) {
      console.error("Error creating audio element:", error)
      setIsAudioLoader("")
      console.error('Failed to play audio')
    }
  }

  const stopAllAudio = () => {
    Object.values(audioElements).forEach(audio => {
      audio.pause()
      audio.currentTime = 0
    })
    setCurrentlyPlaying(null)
  }

  const fetchUserAudioFiles = async () => {
    setIsLoadingUserAudio(true)
    try {
      const userRaw = localStorage.getItem("user")
      const tokenUser = userRaw ? JSON.parse(userRaw) : {}
      const jwtToken = localStorage.getItem("jwtToken") || ""

      const response = await fetch(`${baseUrl}/get-user-audio-files/`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setUserAudioFiles(data.audio_files || [])
      } else {
        const errorData = await response.json()
        console.error("Failed to fetch user audio files:", errorData.error)
        setUserAudioFiles([])
      }
    } catch (error) {
      console.error("Error fetching user audio files:", error)
      setUserAudioFiles([])
    } finally {
      setIsLoadingUserAudio(false)
    }
  }

  const fetchTiktokSounds = async () => {
    setIsLoadingTiktokSounds(true)
    try {
      const userRaw = localStorage.getItem("user")
      const tokenUser = userRaw ? JSON.parse(userRaw) : {}
      const jwtToken = localStorage.getItem("jwtToken") || ""

      const response = await fetch(`${baseUrl}/get-tiktok-sounds/`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setTiktokSounds(data.sounds || [])
      } else {
        const errorData = await response.json()
        console.error("Failed to fetch TikTok sounds:", errorData.error)
        setTiktokSounds([])
      }
    } catch (error) {
      console.error("Error fetching TikTok sounds:", error)
      setTiktokSounds([])
    } finally {
      setIsLoadingTiktokSounds(false)
    }
  }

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
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="bg-blue-500 text-white hover:bg-blue-600">
                Edit details
                <ChevronDown size={16} className="ml-2" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => setIsEditModalOpen(true)}>
                Schedule
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleUGCModalOpen}>
                UGC Avatars
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleDemosModalOpen}>
                Demos
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleHooksModalOpen}>
                Hooks
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleCaptionsModalOpen}>
                TikTok Captions
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleSoundsModalOpen}>
                Sounds
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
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


                console.log(responseData);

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
                    className={`text-sm border px-3 py-1 rounded-md mr-2 mb-2 ${isNearest ? "bg-blue-300 bg-opacity-50" : ""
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
          <div className="w-full text-center mb-8">
            <h1 className="text-sm font-bold mb-2">Choose Tiktok Campaign Publish type </h1>

            <div className="flex flex-col gap-3 p-4 w-128 rounded-2xl border border-gray-200 shadow-sm bg-white">
              <div className="flex items-center justify-between">
                <span className="text-base font-semibold text-gray-900">
                  Publish Immediately
                </span>
                <Switch
                  checked={publishNow}
                  onCheckedChange={setPublishNow}
                  className="data-[state=checked]:bg-blue-600"
                  onClick={handleTiktokAPiType}
                />
              </div>

              {/* Description */}
              {publishNow ? (
                <Label className="text-sm text-start font-medium text-blue-600">
                  Will publish directly to TikTok Feed
                </Label>
              ) : (
                <Label className="text-sm text-start font-medium text-orange-600">
                  Will save as a Draft in TikTok
                </Label>
              )}
            </div>


            {error && <div className="bg-destructive/15 text-destructive p-4 rounded-md mb-6 w-full max-w-xl mx-auto">{error}</div>}
          </div>
          <h3 className="text-lg font-semibold mb-4">Auto-publishing</h3>
          <RadioGroup value={selectedAccount} onValueChange={handleAccountChange} className="space-y-3">
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="no-account" id="no-account" />
              <Label htmlFor="no-account">No Account</Label>
            </div>
            {connectedAccounts && connectedAccounts.length > 0 && (
              connectedAccounts.map((account) => (
                <div className="flex items-center space-x-2" key={account.id}>
                  <RadioGroupItem value={account.id.toString()} id={`account-${account.id}`} />
                  <Label htmlFor={`account-${account.id}`}>{account.username}</Label>
                </div>
              ))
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
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Videos</h2>

          {/* Pagination - Top Right */}
          {campaign?.generated_videos && campaign.generated_videos.length > 0 && totalPages > 1 && (
            <div className="flex items-center gap-3">
              {/* Pagination Info */}
              <div className="text-sm text-gray-500">
                Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, totalVideos)} of {totalVideos} videos
              </div>

              {/* Pagination Controls */}
              <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-lg p-1 shadow-sm">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={!hasPrevious}
                  className="h-8 w-8 p-0 hover:bg-gray-100 disabled:opacity-50"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </Button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum: number
                    if (totalPages <= 5) {
                      pageNum = i + 1
                    } else if (currentPage <= 3) {
                      pageNum = i + 1
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i
                    } else {
                      pageNum = currentPage - 2 + i
                    }

                    return (
                      <Button
                        key={pageNum}
                        variant={currentPage === pageNum ? "default" : "ghost"}
                        size="sm"
                        onClick={() => handlePageChange(pageNum)}
                        className={`h-8 w-8 p-0 text-sm font-medium ${currentPage === pageNum
                            ? "bg-blue-600 text-white hover:bg-blue-700"
                            : "hover:bg-gray-100"
                          }`}
                      >
                        {pageNum}
                      </Button>
                    )
                  })}
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={!hasNext}
                  className="h-8 w-8 p-0 hover:bg-gray-100 disabled:opacity-50"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Button>
              </div>
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="text-center py-8">Loading videos...</div>
        ) : error ? (
          <div className="text-center py-8 text-red-500">{error}</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {/* {campaign?.status === "PENDING" || demosGenerating || ugcGenerating ? (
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
                    <p className="text-sm text-gray-600">
                      {demosGenerating ? "Generating video with demos..." : ugcGenerating ? "Generating video with uploaded videos..." : isPolling ? "Checking status..." : "Video Generating..."}
                    </p>
                  </div>
                </div>
              </Card>
            ) : */}
            
            {campaign?.generated_videos && campaign.generated_videos.length > 0 ? (
              campaign.generated_videos
                .filter(video => video.status === "SUCCEEDED")
                .map((video, index) => (
                  <Card key={video.id} className="overflow-hidden">
                    <div className="relative aspect-[9/16] bg-gray-100">
                      <video
                        src={video.url}
                        controls
                        className="w-full h-full object-cover"
                        preload="metadata"
                      />
                      <div className="absolute top-2 left-2 bg-black bg-opacity-70 text-white px-2 py-1 rounded text-xs">
                        Video {((currentPage - 1) * pageSize) + index + 1}
                      </div>
                    </div>
                  </Card>
                ))
            ) : campaign?.url ? (
              <Card className="overflow-hidden">
                <div className="relative aspect-[9/16] bg-gray-100">
                  <video src={campaign.url} controls className="w-full h-full object-cover" />
                </div>
              </Card>
            ) : (
              <div className="col-span-full text-center py-8 text-gray-500">No videos found</div>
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
                  setScheduleValidationWarning("")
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

                          // Apply TikTok rate limiting when user changes a time
                          const uploadsCount = Number.parseInt(uploadsPerDay, 10) || 1
                          if (uploadsCount > 1) {
                            const validatedTimes = validateAndAdjustUploadTimes(newTimes, uploadsCount)
                            setUploadTimes(validatedTimes)
                          } else {
                            setUploadTimes(newTimes)
                          }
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

            {/* Validation Warning */}
            {scheduleValidationWarning && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <div className="flex items-start gap-2">
                  <svg className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <div className="text-sm text-yellow-800">
                    <p className="font-medium">Schedule Adjusted</p>
                    <p>{scheduleValidationWarning}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3 mt-6">
              <Button variant="outline" onClick={() => {
                setIsEditModalOpen(false)
                setScheduleValidationWarning("")
              }}>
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

      {/* UGC Videos Modal */}
      <Dialog open={isUGCModalOpen} onOpenChange={setIsUGCModalOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden">
          <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <DialogTitle>Edit Campaign Videos</DialogTitle>
            <span className="text-sm text-gray-500">
              {selectedVideos.size} selected
            </span>
          </DialogHeader>

          <Tabs defaultValue="uploaded-videos" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="uploaded-videos">
                Uploaded Videos
                {uploadedVideos.length > 0 && (
                  <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                    {uploadedVideos.filter(v => selectedVideos.has(`uploaded-${v.id}`)).length}/{uploadedVideos.length}
                  </span>
                )}
              </TabsTrigger>
              <TabsTrigger value="custom-avatars">
                UGC Videos
                {aiAvatars.length > 0 && (
                  <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                    {aiAvatars.filter(v => selectedVideos.has(`ugc-${v.id}`)).length}/{aiAvatars.length}
                  </span>
                )}
              </TabsTrigger>
              <TabsTrigger value="default-ugc">
                Default Avatars
                {defaultAvatars.length > 0 && (
                  <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                    {defaultAvatars.filter(v => selectedVideos.has(`default-${v.id}`)).length}/{defaultAvatars.length}
                  </span>
                )}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="uploaded-videos" className="mt-4">
              <div className="max-h-96 overflow-y-auto">
                {ugcLoading ? (
                  <div className="flex justify-center items-center h-32">
                    <div className="text-center">Loading campaign videos...</div>
                  </div>
                ) : uploadedVideos.length === 0 ? (
                  <div className="flex justify-center items-center h-32">
                    <div className="text-center text-gray-500">No uploaded videos found</div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {uploadedVideos.map((video) => (
                      <div key={video.id} className="relative group cursor-pointer">
                        <div
                          className={`relative aspect-[9/16] rounded-lg overflow-hidden border-2 transition-all ${selectedVideos.has(`uploaded-${video.id}`)
                              ? "border-blue-500 bg-blue-50"
                              : "border-gray-200 hover:border-gray-300"
                            }`}
                          onClick={() => handleVideoSelect(video.id.toString(), 'uploaded')}
                        >
                          <video
                            src={video.url}
                            className="w-full h-full object-cover"
                            muted
                            onMouseEnter={(e) => e.currentTarget.play()}
                            onMouseLeave={(e) => e.currentTarget.pause()}
                          />
                          {selectedVideos.has(`uploaded-${video.id}`) && (
                            <div className="absolute top-2 right-2 bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center">
                              ✓
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="custom-avatars" className="mt-4">
              <div className="max-h-96 overflow-y-auto">
                {ugcLoading ? (
                  <div className="flex justify-center items-center h-32">
                    <div className="text-center">Loading campaign videos...</div>
                  </div>
                ) : aiAvatars.length === 0 ? (
                  <div className="flex justify-center items-center h-32">
                    <div className="text-center text-gray-500">No UGC videos found</div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {aiAvatars.map((avatar) => (
                      <div key={avatar.id} className="relative group cursor-pointer">
                        <div
                          className={`relative aspect-[9/16] rounded-lg overflow-hidden border-2 transition-all ${selectedVideos.has(`ugc-${avatar.id}`)
                              ? "border-blue-500 bg-blue-50"
                              : "border-gray-200 hover:border-gray-300"
                            }`}
                          onClick={() => handleVideoSelect(avatar.id.toString(), 'ugc')}
                        >
                          <video
                            src={avatar.url}
                            className="w-full h-full object-cover"
                            muted
                            onMouseEnter={(e) => e.currentTarget.play()}
                            onMouseLeave={(e) => e.currentTarget.pause()}
                          />
                          {selectedVideos.has(`ugc-${avatar.id}`) && (
                            <div className="absolute top-2 right-2 bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center">
                              ✓
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="default-ugc" className="mt-4">
              <div className="max-h-96 overflow-y-auto">
                {ugcLoading ? (
                  <div className="flex justify-center items-center h-32">
                    <div className="text-center">Loading campaign videos...</div>
                  </div>
                ) : defaultAvatars.length === 0 ? (
                  <div className="flex justify-center items-center h-32">
                    <div className="text-center text-gray-500">No default avatars found</div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {defaultAvatars.map((avatar) => (
                      <div key={avatar.id} className="relative group cursor-pointer">
                        <div
                          className={`relative aspect-[9/16] rounded-lg overflow-hidden border-2 transition-all ${selectedVideos.has(`default-${avatar.id}`)
                              ? "border-blue-500 bg-blue-50"
                              : "border-gray-200 hover:border-gray-300"
                            }`}
                          onClick={() => handleVideoSelect(avatar.id.toString(), 'default')}
                        >
                          <video
                            src={avatar.url}
                            className="w-full h-full object-cover"
                            muted
                            onMouseEnter={(e) => e.currentTarget.play()}
                            onMouseLeave={(e) => e.currentTarget.pause()}
                          />
                          {selectedVideos.has(`default-${avatar.id}`) && (
                            <div className="absolute top-2 right-2 bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center">
                              ✓
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter className="flex justify-end gap-3 mt-6">
            <Button variant="outline" onClick={() => setIsUGCModalOpen(false)} disabled={ugcSaving}>
              Cancel
            </Button>
            <Button onClick={handleSaveUGCVideos} disabled={ugcSaving}>
              {ugcSaving ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Hooks Modal */}
      <Dialog open={isHooksModalOpen} onOpenChange={setIsHooksModalOpen}>
        <DialogContent className="max-w-6xl max-h-[80vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle>Edit Hooks</DialogTitle>
          </DialogHeader>

          <div className="py-4">
            <p className="text-sm text-gray-600 mb-6">
              Your automation campaign will cycle through these hooks, choosing a random hook every time a video is generated.
            </p>

            <div className="flex gap-2 mb-6">
              <Input
                placeholder="Add a new hook..."
                value={newHook}
                onChange={(e) => setNewHook(e.target.value)}
                onKeyPress={handleKeyPress}
                className="flex-1"
              />
              <Button onClick={handleAddHook} disabled={!newHook.trim()}>
                Add Hook
              </Button>
            </div>

            <div className="max-h-80 overflow-y-auto space-y-3">
              {hooks.map((hook, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg border"
                >
                  <div className="flex-1 text-sm">
                    {typeof hook === 'string' ? hook : hook.text}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteHook(index)}
                    className="text-gray-400 hover:text-red-500 p-1"
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              ))}
            </div>

            <div className="mt-6 text-sm text-gray-500">
              {hooks.length} hooks
            </div>
          </div>

          <DialogFooter className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setIsHooksModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveHooks}>
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* TikTok Captions Modal */}
      <Dialog open={isCaptionsModalOpen} onOpenChange={setIsCaptionsModalOpen}>
        <DialogContent className="max-w-6xl max-h-[80vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle>Edit TikTok Captions</DialogTitle>
          </DialogHeader>

          <div className="py-4">
            <p className="text-sm text-gray-600 mb-6">
              If you have your campaign setup to automatically post to TikTok, your automation campaign will cycle through these captions, choosing a random caption to use every time a video is published
            </p>

            <div className="flex gap-2 mb-6">
              <Input
                placeholder="Add a new caption..."
                value={newCaption}
                onChange={(e) => setNewCaption(e.target.value)}
                onKeyPress={handleCaptionKeyPress}
                className="flex-1"
              />
              <Button onClick={handleAddCaption} disabled={!newCaption.trim()}>
                Add Caption
              </Button>
            </div>

            {captions.length === 0 ? (
              <div className="text-center py-12">
                <h3 className="text-lg font-medium mb-2">No captions available</h3>
                <p className="text-gray-500 mb-4">Your TikTok captions will default to "#fyp"</p>
                <Button variant="outline" onClick={handleAddSampleCaptions}>
                  Add sample captions
                </Button>
              </div>
            ) : (
              <div className="max-h-80 overflow-y-auto space-y-3">
                {captions.map((caption, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg border"
                  >
                    <div className="flex-1 text-sm">
                      {caption}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteCaption(index)}
                      className="text-gray-400 hover:text-red-500 p-1"
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6 text-sm text-gray-500">
              {captions.length} captions
            </div>
          </div>

          <DialogFooter className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setIsCaptionsModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveCaptions}>
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Product Demos Modal */}
      <Dialog open={isDemosModalOpen} onOpenChange={setIsDemosModalOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden">
          <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <DialogTitle>Edit Demo Videos</DialogTitle>
            <span className="text-sm text-gray-500">
              {selectedDemos.size} selected
            </span>
          </DialogHeader>

          <div className="max-h-96 overflow-y-auto">
            {demosLoading ? (
              <div className="flex justify-center items-center h-32">
                <div className="text-center">Loading demo videos...</div>
              </div>
            ) : productDemos.length === 0 ? (
              <div className="flex justify-center items-center h-32">
                <div className="text-center text-gray-500">No demo videos found</div>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {productDemos.map((demo) => (
                  <div key={demo.id} className="relative group cursor-pointer">
                    <div
                      className={`relative aspect-[9/16] rounded-lg overflow-hidden border-2 transition-all ${selectedDemos.has(demo.id.toString())
                          ? "border-blue-500 bg-blue-50"
                          : "border-gray-200 hover:border-gray-300"
                        }`}
                      onClick={() => handleDemoSelect(demo.id.toString())}
                    >
                      <video
                        src={demo.url}
                        className="w-full h-full object-cover"
                        muted
                        onMouseEnter={(e) => e.currentTarget.play()}
                        onMouseLeave={(e) => e.currentTarget.pause()}
                      />
                      {selectedDemos.has(demo.id.toString()) && (
                        <div className="absolute top-2 right-2 bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center">
                          ✓
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <DialogFooter className="flex justify-end gap-3 mt-6">
            <Button variant="outline" onClick={() => setIsDemosModalOpen(false)} disabled={demosSaving}>
              Cancel
            </Button>
            <Button onClick={handleSaveProductDemos} disabled={demosSaving}>
              {demosSaving ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Sounds Modal */}
      <Dialog open={isSoundsModalOpen} onOpenChange={setIsSoundsModalOpen}>
        <DialogContent className="max-w-4xl w-full max-h-[90vh] p-0 overflow-hidden [&>button]:hidden">
          <div className="flex flex-col h-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <DialogTitle className="text-xl font-semibold text-gray-800">Choose background music</DialogTitle>
                <button
                  onClick={() => setIsSoundsModalOpen(false)}
                  className="h-8 w-8 flex items-center justify-center hover:bg-gray-100 rounded-md transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Tabs */}
              <div className="flex space-x-1 mb-6">
                <button
                  onClick={() => setSoundModalTab("templates")}
                  className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${soundModalTab === "templates"
                      ? "bg-gray-100 text-gray-900"
                      : "text-gray-500 hover:text-gray-700"
                    }`}
                >
                  Templates
                </button>
                <button
                  onClick={() => setSoundModalTab("uploaded")}
                  className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${soundModalTab === "uploaded"
                      ? "bg-gray-100 text-gray-900"
                      : "text-gray-500 hover:text-gray-700"
                    }`}
                >
                  Uploaded Sounds
                </button>
              </div>

              {/* Content based on selected tab */}
              {soundModalTab === "templates" ? (
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const allSoundIds = tiktokSounds.map(sound => `tiktok-${sound.id}`)
                        const allSoundNames = tiktokSounds.map(sound => sound.name)

                        // Check if all sounds are currently selected
                        const allSelected = allSoundIds.every(id => selectedSounds.has(id))

                        if (allSelected) {
                          // If all are selected, deselect all
                          setSelectedSounds(new Set())
                          setSelectedSoundNames(new Set())
                        } else {
                          // If not all are selected, select all (excluding "No Sound")
                          setSelectedSounds(new Set(allSoundIds))
                          setSelectedSoundNames(new Set(allSoundNames))
                        }
                      }}
                    >
                      {tiktokSounds.every(sound => selectedSounds.has(`tiktok-${sound.id}`)) ? "Deselect All" : "Select All"}
                    </Button>
                  </div>
                  <div className="grid grid-cols-4 gap-4 max-h-[400px] overflow-y-auto px-2 py-2">
                    {/* No Sound Option */}
                    <div
                      className={`relative cursor-pointer rounded-lg overflow-hidden ${selectedSounds.has("no-sound") ? "ring-2 ring-blue-500" : ""
                        }`}
                      onClick={() => {
                        setSelectedSounds(prev => {
                          const newSet = new Set(prev)
                          if (newSet.has("no-sound")) {
                            newSet.delete("no-sound")
                          } else {
                            newSet.add("no-sound")
                          }
                          return newSet
                        })
                        setSelectedSoundNames(prev => {
                          const newSet = new Set(prev)
                          if (newSet.has("No Sound")) {
                            newSet.delete("No Sound")
                          } else {
                            newSet.add("No Sound")
                          }
                          return newSet
                        })
                      }}
                    >
                      <div className="aspect-square bg-gray-200 flex items-center justify-center">
                        <X className="h-8 w-8 text-gray-500" />
                      </div>
                      <div className="p-2 text-center">
                        <p className="text-sm font-medium text-gray-900">No Sound</p>
                      </div>
                    </div>

                    {/* Template Music Options */}
                    {isLoadingTiktokSounds ? (
                      // Loading skeleton
                      Array.from({ length: 16 }).map((_, index) => (
                        <div key={index} className="relative rounded-lg overflow-hidden">
                          <div className="aspect-square bg-gray-300 animate-pulse"></div>
                          <div className="p-2 text-center">
                            <div className="h-4 bg-gray-300 rounded animate-pulse"></div>
                          </div>
                        </div>
                      ))
                    ) : tiktokSounds.length > 0 ? (
                      tiktokSounds.map((sound) => (
                        <div
                          key={sound.id}
                          data-sound-id={sound.id}
                          className={`relative cursor-pointer rounded-lg overflow-hidden ${selectedSounds.has(`tiktok-${sound.id}`) ? "ring-2 ring-blue-500 bg-blue-50" : ""
                            }`}
                          onClick={() => {
                            setSelectedSounds(prev => {
                              const newSet = new Set(prev)
                              if (newSet.has(`tiktok-${sound.id}`)) {
                                newSet.delete(`tiktok-${sound.id}`)
                              } else {
                                newSet.add(`tiktok-${sound.id}`)
                              }
                              return newSet
                            })
                            setSelectedSoundNames(prev => {
                              const newSet = new Set(prev)
                              if (newSet.has(sound.name)) {
                                newSet.delete(sound.name)
                              } else {
                                newSet.add(sound.name)
                              }
                              return newSet
                            })
                          }}
                        >
                          <div className="aspect-square bg-gray-300 flex items-center justify-center relative group">
                            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-200 flex items-center justify-center z-30">
                              <div className={`transition-opacity duration-200 ${'opacity-0 group-hover:opacity-100'
                                }`}>
                                {isAudioLoader === `tiktok-${sound.id}` ? (
                                  <div className="p-2 bg-black bg-opacity-50 rounded-full">
                                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                                  </div>
                                ) : (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      playAudio(`tiktok-${sound.id}`, sound.audio_file)
                                    }}
                                    className="p-2 bg-black bg-opacity-50 rounded-full hover:bg-opacity-70 transition-all duration-200"
                                  >
                                    {currentlyPlaying === `tiktok-${sound.id}` ? (
                                      <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 24 24"
                                        fill="currentColor"
                                        className="h-6 w-6 text-white"
                                      >
                                        <rect x="6" y="4" width="4" height="16" />
                                        <rect x="14" y="4" width="4" height="16" />
                                      </svg>
                                    ) : (
                                      <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 24 24"
                                        fill="currentColor"
                                        className="h-6 w-6 text-white"
                                      >
                                        <path d="M8 5v14l11-7z" />
                                      </svg>
                                    )}
                                  </button>
                                )}
                              </div>
                            </div>
                            {sound.image ? (
                              <div className="relative w-full h-full">
                                <img
                                  src={`${baseUrl}/${sound.image}`}
                                  alt={sound.name}
                                  className="w-full h-full object-cover"
                                  onLoad={() => {
                                    // Ensure play button is visible after image loads
                                    const container = document.querySelector(`[data-sound-id="${sound.id}"]`)
                                    if (container) {
                                      container.classList.add('image-loaded')
                                    }
                                  }}
                                />
                                {currentlyPlaying === `tiktok-${sound.id}` && (
                                  <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center z-20">
                                    <div className="flex items-center gap-1">
                                      <div className="w-1 h-4 bg-white rounded-full animate-pulse"></div>
                                      <div className="w-1 h-6 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.1s' }}></div>
                                      <div className="w-1 h-4 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                                      <div className="w-1 h-8 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.3s' }}></div>
                                      <div className="w-1 h-4 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                                    </div>
                                  </div>
                                )}
                              </div>
                            ) : (
                              <div className="w-12 h-12 bg-gray-400 rounded-full flex items-center justify-center">
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  className="h-6 w-6 text-gray-600"
                                >
                                  <path d="M9 18V5l12-2v13" />
                                  <circle cx="6" cy="18" r="3" />
                                  <circle cx="18" cy="16" r="3" />
                                </svg>
                              </div>
                            )}
                          </div>
                          <div className="p-2 text-center">
                            <p className="text-sm font-medium text-gray-900 truncate">{sound.name}</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      // Empty state
                      <div className="col-span-4 text-center py-8 text-gray-500">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="h-12 w-12 mx-auto mb-3 text-gray-300"
                        >
                          <path d="M9 18V5l12-2v13" />
                          <circle cx="6" cy="18" r="3" />
                          <circle cx="18" cy="16" r="3" />
                        </svg>
                        <p className="text-sm">No TikTok sounds available</p>
                        <p className="text-xs text-gray-400 mt-1">Sounds will appear here when available</p>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex justify-between items-center mb-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const allSoundIds = [
                          ...uploadedSounds.map(sound => sound.id),
                          ...userAudioFiles.map(audio => `server-${audio.id}`)
                        ]
                        const allSoundNames = [
                          ...uploadedSounds.map(sound => sound.name),
                          ...userAudioFiles.map(audio => audio.name)
                        ]

                        // Check if all sounds are currently selected
                        const allSelected = allSoundIds.every(id => selectedSounds.has(id))

                        if (allSelected) {
                          // If all are selected, deselect all
                          setSelectedSounds(new Set())
                          setSelectedSoundNames(new Set())
                        } else {
                          // If not all are selected, select all
                          setSelectedSounds(new Set(allSoundIds))
                          setSelectedSoundNames(new Set(allSoundNames))
                        }
                      }}
                    >
                      {(uploadedSounds.length > 0 || userAudioFiles.length > 0) &&
                        [...uploadedSounds.map(sound => sound.id), ...userAudioFiles.map(audio => `server-${audio.id}`)]
                          .every(id => selectedSounds.has(id)) ? "Deselect All" : "Select All"}
                    </Button>
                  </div>
                  {/* Upload Audio Button */}
                  <div className="relative">
                    <input
                      type="file"
                      accept="audio/*"
                      onChange={handleAudioUpload}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      id="audio-upload"
                    />
                    <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 flex items-center justify-center gap-2">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-5 w-5"
                      >
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="7,10 12,15 17,10" />
                        <line x1="12" y1="15" x2="12" y2="3" />
                      </svg>
                      Upload audio
                    </Button>
                  </div>

                  {/* Uploaded Sounds List */}
                  <div className="space-y-3 max-h-[500px] overflow-y-auto px-3 py-3">
                    {/* Currently uploading files */}
                    {uploadedSounds.map((sound) => (
                      <div
                        key={sound.id}
                        className={`bg-white border border-gray-200 rounded-lg p-4 cursor-pointer ${selectedSounds.has(sound.id) ? "ring-2 ring-blue-500 bg-blue-50" : ""
                          }`}
                        onClick={() => {
                          if (!sound.isUploading) {
                            setSelectedSounds(prev => {
                              const newSet = new Set(prev)
                              if (newSet.has(sound.id)) {
                                newSet.delete(sound.id)
                              } else {
                                newSet.add(sound.id)
                              }
                              return newSet
                            })
                            setSelectedSoundNames(prev => {
                              const newSet = new Set(prev)
                              if (newSet.has(sound.name)) {
                                newSet.delete(sound.name)
                              } else {
                                newSet.add(sound.name)
                              }
                              return newSet
                            })
                          }
                        }}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                            {sound.isUploading ? (
                              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500"></div>
                            ) : (
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="h-5 w-5 text-gray-600"
                              >
                                <path d="M9 18V5l12-2v13" />
                                <circle cx="6" cy="18" r="3" />
                                <circle cx="18" cy="16" r="3" />
                              </svg>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            {editingSoundId === sound.id ? (
                              <input
                                type="text"
                                value={editingSoundName}
                                onChange={(e) => setEditingSoundName(e.target.value)}
                                className="w-full text-sm font-medium text-gray-900 bg-transparent border-b border-gray-300 focus:outline-none focus:border-blue-500"
                                autoFocus
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    handleSaveEdit()
                                  } else if (e.key === 'Escape') {
                                    handleCancelEdit()
                                  }
                                }}
                                onClick={(e) => e.stopPropagation()}
                              />
                            ) : (
                              <p className="text-sm font-medium text-gray-900 truncate">
                                {sound.name}
                              </p>
                            )}
                          </div>
                          <div className="flex gap-2">
                            {sound.isUploading ? (
                              <span className="text-sm text-gray-500">Uploading...</span>
                            ) : editingSoundId === sound.id ? (
                              <>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    handleSaveEdit()
                                  }}
                                  className="text-sm text-green-600 hover:text-green-800 font-medium"
                                >
                                  Save
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    handleCancelEdit()
                                  }}
                                  className="text-sm text-gray-600 hover:text-gray-800 font-medium"
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    handleEditSound(sound.id, sound.name)
                                  }}
                                  className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    handleDeleteSound(sound.id)
                                  }}
                                  className="text-sm text-red-600 hover:text-red-800 font-medium"
                                >
                                  Delete
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}

                    {/* Server-side user audio files */}
                    {isLoadingUserAudio ? (
                      // Loading skeleton
                      Array.from({ length: 3 }).map((_, index) => (
                        <div key={`loading-${index}`} className="bg-white border border-gray-200 rounded-lg p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-300"></div>
                            </div>
                            <div className="flex-1">
                              <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                            </div>
                            <div className="flex gap-2">
                              <div className="h-4 w-12 bg-gray-200 rounded animate-pulse"></div>
                              <div className="h-4 w-12 bg-gray-200 rounded animate-pulse"></div>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : userAudioFiles.length > 0 ? (
                      userAudioFiles.map((audioFile) => (
                        <div
                          key={`server-${audioFile.id}-${audioFile.updated_at}`}
                          className={`bg-white border border-gray-200 rounded-lg p-4 cursor-pointer ${selectedSounds.has(`server-${audioFile.id}`) ? "ring-2 ring-blue-500 bg-blue-50" : ""
                            }`}
                          onClick={() => {
                            setSelectedSounds(prev => {
                              const newSet = new Set(prev)
                              if (newSet.has(`server-${audioFile.id}`)) {
                                newSet.delete(`server-${audioFile.id}`)
                              } else {
                                newSet.add(`server-${audioFile.id}`)
                              }
                              return newSet
                            })
                            setSelectedSoundNames(prev => {
                              const newSet = new Set(prev)
                              if (newSet.has(audioFile.name)) {
                                newSet.delete(audioFile.name)
                              } else {
                                newSet.add(audioFile.name)
                              }
                              return newSet
                            })
                          }}
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center relative group">
                              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-200 flex items-center justify-center z-30">
                                <div className={`transition-opacity duration-200 ${'opacity-0 group-hover:opacity-100'
                                  }`}>
                                  {isAudioLoader === `server-${audioFile.id}` ? (
                                    <div className="p-1.5 bg-black bg-opacity-50 rounded-full">
                                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                    </div>
                                  ) : (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        playAudio(`server-${audioFile.id}`, audioFile.audio_file)
                                      }}
                                      className="p-1.5 bg-black bg-opacity-50 rounded-full hover:bg-opacity-70 transition-all duration-200"
                                    >
                                      {currentlyPlaying === `server-${audioFile.id}` ? (
                                        <svg
                                          xmlns="http://www.w3.org/2000/svg"
                                          viewBox="0 0 24 24"
                                          fill="currentColor"
                                          className="h-4 w-4 text-white"
                                        >
                                          <rect x="6" y="4" width="4" height="16" />
                                          <rect x="14" y="4" width="4" height="16" />
                                        </svg>
                                      ) : (
                                        <svg
                                          xmlns="http://www.w3.org/2000/svg"
                                          viewBox="0 0 24 24"
                                          fill="currentColor"
                                          className="h-4 w-4 text-white"
                                        >
                                          <path d="M8 5v14l11-7z" />
                                        </svg>
                                      )}
                                    </button>
                                  )}
                                </div>
                              </div>
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="h-5 w-5 text-gray-600"
                              >
                                <path d="M9 18V5l12-2v13" />
                                <circle cx="6" cy="18" r="3" />
                                <circle cx="18" cy="16" r="3" />
                              </svg>
                              {currentlyPlaying === `server-${audioFile.id}` && (
                                <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center z-20">
                                  <div className="flex items-center gap-1">
                                    <div className="w-1 h-3 bg-white rounded-full animate-pulse"></div>
                                    <div className="w-1 h-4 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.1s' }}></div>
                                    <div className="w-1 h-3 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                                    <div className="w-1 h-5 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.3s' }}></div>
                                    <div className="w-1 h-3 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                                  </div>
                                </div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              {editingSoundId === `server-${audioFile.id}` ? (
                                <input
                                  type="text"
                                  value={editingSoundName}
                                  onChange={(e) => setEditingSoundName(e.target.value)}
                                  className="w-full text-sm font-medium text-gray-900 bg-transparent border-b border-gray-300 focus:outline-none focus:border-blue-500"
                                  autoFocus
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      handleSaveEdit()
                                    } else if (e.key === 'Escape') {
                                      handleCancelEdit()
                                    }
                                  }}
                                  onClick={(e) => e.stopPropagation()}
                                />
                              ) : (
                                <>
                                  <p className="text-sm font-medium text-gray-900 truncate">
                                    {audioFile.name}
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    {Math.round(audioFile.duration || 0)}s • {Math.round(audioFile.file_size / 1024)}KB
                                  </p>
                                </>
                              )}
                            </div>
                            <div className="flex gap-2">
                              {isUpdatingAudio === `server-${audioFile.id}` ? (
                                <span className="text-sm text-gray-500">Updating...</span>
                              ) : editingSoundId === `server-${audioFile.id}` ? (
                                <>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      handleSaveEdit()
                                    }}
                                    className="text-sm text-green-600 hover:text-green-800 font-medium"
                                  >
                                    Save
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      handleCancelEdit()
                                    }}
                                    className="text-sm text-gray-600 hover:text-gray-800 font-medium"
                                  >
                                    Cancel
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      handleEditSound(`server-${audioFile.id}`, audioFile.name)
                                    }}
                                    className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      handleDeleteSound(`server-${audioFile.id}`)
                                    }}
                                    className="text-sm text-red-600 hover:text-red-800 font-medium"
                                  >
                                    Delete
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    ) : uploadedSounds.length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="h-12 w-12 mx-auto mb-3 text-gray-300"
                        >
                          <path d="M9 18V5l12-2v13" />
                          <circle cx="6" cy="18" r="3" />
                          <circle cx="18" cy="16" r="3" />
                        </svg>
                        <p className="text-sm">No uploaded sounds yet</p>
                        <p className="text-xs text-gray-400 mt-1">Upload your first audio file</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Save and Cancel Buttons */}
            <div className="flex justify-end gap-3 p-6 pt-4 border-t border-gray-200 bg-white">
              <Button variant="outline" onClick={() => setIsSoundsModalOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={async () => {
                  // Save the selected sounds to the campaign
                  console.log("Current selectedSounds:", Array.from(selectedSounds))
                  console.log("Current selectedSoundNames:", Array.from(selectedSoundNames))

                  if (selectedSounds.size > 0) {
                    try {
                      // Separate TikTok sound IDs and user audio IDs
                      const tiktokSoundIds: number[] = []
                      const userAudioIds: number[] = []

                      selectedSounds.forEach(soundId => {
                        if (soundId.startsWith('tiktok-')) {
                          const id = parseInt(soundId.replace('tiktok-', ''))
                          if (!isNaN(id)) {
                            tiktokSoundIds.push(id)
                          }
                        } else if (soundId.startsWith('server-')) {
                          const id = parseInt(soundId.replace('server-', ''))
                          if (!isNaN(id)) {
                            userAudioIds.push(id)
                          }
                        }
                        // Note: We skip 'no-sound' and uploaded sounds that don't have server IDs
                      })

                      console.log("TikTok sound IDs to save:", tiktokSoundIds)
                      console.log("User audio IDs to save:", userAudioIds)

                      const jwtToken = localStorage.getItem("jwtToken")
                      const response = await fetch(`${baseUrl}/update-campaign-sounds/${campaign.id}/`, {
                        method: "POST",
                        headers: {
                          "Content-Type": "application/json",
                          Authorization: `Bearer ${jwtToken}`,
                        },
                        body: JSON.stringify({
                          tiktok_sound_ids: tiktokSoundIds,
                          user_audio_ids: userAudioIds
                        }),
                      })

                      if (!response.ok) {
                        throw new Error(`Failed to update campaign sounds: ${response.status}`)
                      }

                      const responseData = await response.json()
                      console.log("Campaign sounds updated successfully:", responseData)

                      // Close the modal on success
                      setIsSoundsModalOpen(false)
                    } catch (error) {
                      console.error("Error updating campaign sounds:", error)
                      // You can add user notification here if needed
                      // For now, keep the modal open so user can retry
                    }
                  } else {
                    // No sounds selected, just close the modal
                    setIsSoundsModalOpen(false)
                  }
                }}
                disabled={selectedSounds.size === 0}
              >
                Save
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
