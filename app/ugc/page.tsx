"use client"

import { useState, useEffect, useRef } from "react"
import { ChevronLeft, ChevronRight, Plus, X, AlertCircle, ChevronDown, Divide } from 'lucide-react'
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { usePlan } from "@/hooks/usePlan"
import { showNotification } from "@/lib/utils"

interface Video {
  id: string
  url: string
}

interface Product {
  id: string
  name: string
  description: string
}

interface Hook {
  id: number
  text: string
}

interface Plan {
  id: string
  avatars: number
  campaigns: number
  videos: number
  end_date: string
  payment_method: string
  plan: number
  plan_amount: string
  plan_interval: string
  plan_name: string
  start_date: string
  status: string
  stripe_customer_id: string
  stripe_price_id: string
  stripe_subscription_id: string
  user: number
}

export default function UGCAdCreator() {
  const router = useRouter()
  const [selected, setSelected] = useState("middle")
  const buttons = [
    {
      id: "top",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="lucide lucide-align-vertical-justify-start w-4 h-4"
        >
          <rect width="14" height="6" x="5" y="16" rx="2" />
          <rect width="10" height="6" x="7" y="6" rx="2" />
          <path d="M2 2h20" />
        </svg>
      ),
    },
    {
      id: "middle",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="lucide lucide-align-vertical-space-around w-4 h-4"
        >
          <rect width="10" height="6" x="7" y="9" rx="2" />
          <path d="M22 20H2" />
          <path d="M22 4H2" />
        </svg>
      ),
    },
    {
      id: "bottom",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="lucide lucide-align-vertical-justify-end w-4 h-4"
        >
          <rect width="14" height="6" x="5" y="12" rx="2" />
          <rect width="10" height="6" x="7" y="2" rx="2" />
          <path d="M2 22h20" />
        </svg>
      ),
    },
  ]
  const getJustifyClass = (alignment: "top" | "middle" | "bottom") => {
    console.log("alignment: ", alignment)
    switch (alignment) {
      case "top":
        return "items-start"
      case "middle":
        return "items-center"
      case "bottom":
        return "items-end"
      default:
        return "items-center"
    }
  }

  const [hookText, setHookText] = useState("")
  const handleClick = () => {
    router.push("/dashboard/settings")
  }
  const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL
  const [selectedAvatar, setSelectedAvatar] = useState(0)
  const [selectedUgc, setSelectedUgc] = useState(0)
  const [selectedUploaded, setSelectedUploaded] = useState(0)
  const [selectedDemo, setSelectedDemo] = useState(1)
  const [currentHookIndex, setCurrentHookIndex] = useState(0)
  const [demos, setDemos] = useState<Array<{ id: string; url: string }>>([])
  const [isLoading, setIsLoading] = useState(true)
  const videoRefs = useRef<{ [key: number]: HTMLVideoElement | null }>({})
  const [demovideos, setDemoVideos] = useState<Video[]>([])
  const [avatars, setAvatars] = useState<Array<{ id: string; url: string }>>([])
  const [ugc, setUgc] = useState<Array<{ id: string; url: string }>>([])
  const [avatarsuploads, setAvatarsUploads] = useState<Array<{ id: string; url: string }>>([])
  const [generatingVideos, setGeneratingVideos] = useState<
    { id: string; status: "generating" | "pending" | "completed"; url?: string; task_id?: string }[]
  >([])
  const [error, setError] = useState<string | null>(null)

  // New state for products and hooks
  const [products, setProducts] = useState<Product[]>([])
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [allProduct, setAllProduct] = useState<Product[]>([])

  const [hooks, setHooks] = useState<Hook[]>([])
  const [isLoadingProducts, setIsLoadingProducts] = useState(false)
  const [isLoadingHooks, setIsLoadingHooks] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const { plan: userPlan, hasRemainingVideos } = usePlan()
  const [disabledPlan, setDisabledPlan] = useState(false)

  // TikTok Modal States
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedVideoForPublish, setSelectedVideoForPublish] = useState<string | null>(null)
  const [selectedAccount, setSelectedAccount] = useState("@searchthetrend")
  const [caption, setCaption] = useState("")
  const [visibility, setVisibility] = useState("public")
  const [allowComment, setAllowComment] = useState(true)
  const [allowDuet, setAllowDuet] = useState(true)
  const [allowStitch, setAllowStitch] = useState(true)
  const [discloseContent, setDiscloseContent] = useState(false)
  const [agreeToTerms, setAgreeToTerms] = useState(false)
  const [isTikTokPublishing, setIsTikTokPublishing] = useState(false)

  // Sound Modal States
  const [isSoundModalOpen, setIsSoundModalOpen] = useState(false)
  const [soundModalTab, setSoundModalTab] = useState<"templates" | "uploaded">("templates")
  const [selectedSound, setSelectedSound] = useState<string | null>(null)
  const [selectedSoundName, setSelectedSoundName] = useState<string>("")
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

  // Add state for connected TikTok accounts
  const [connectedAccounts, setConnectedAccounts] = useState<any[]>([])
  const [isLoadingAccounts, setIsLoadingAccounts] = useState(false)

  // Loading states for different sections
  const [isLoadingAvatars, setIsLoadingAvatars] = useState(true)
  const [isLoadingUgc, setIsLoadingUgc] = useState(true)
  const [isLoadingUploads, setIsLoadingUploads] = useState(true)
  const [isLoadingVideos, setIsLoadingVideos] = useState(true)

  // Loader
  const [isAudioLoader, setIsAudioLoader] = useState<string | "">("")

  // Switch toggle for tiktok publish video
  const [publishNow, setPublishNow] = useState(false);

  const [allowPersonalBrand, setAllowPersonalBrand] = useState(false)
  const [allowAnotherBrand, setAllowAnotherBrand] = useState(false)
  const [brandedToTerms, setAgreeToBrandedTerms] = useState(false)

  const selectedItem =
    selectedAvatar >= 0 && avatars[selectedAvatar]
      ? avatars[selectedAvatar]
      : selectedUgc >= 0 && ugc[selectedUgc]
        ? ugc[selectedUgc]
        : selectedUploaded >= 0 && avatarsuploads[selectedUploaded]
          ? avatarsuploads[selectedUploaded]
          : null
  const getAuthDetails = () => {
    const jwtToken = localStorage.getItem("jwtToken") || "{}"
    const user = JSON.parse(localStorage.getItem("user") || "{}")
    return { jwtToken, user }
  }

  // Add function to fetch connected TikTok accounts
  const fetchConnectedAccounts = async () => {
    setIsLoadingAccounts(true)
    try {
      const { jwtToken, user } = getAuthDetails()
      const response = await fetch(`${baseUrl}/get-all-accounts/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          email: user?.user?.email,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setConnectedAccounts(Array.isArray(data.accounts) ? data.accounts : [])

        // Set the selected account to the user's selected account or the first available account
        if (user?.user?.selected_tiktok_account) {
          setSelectedAccount(user.user.selected_tiktok_account.toString())
        } else if (data.accounts && data.accounts.length > 0) {
          setSelectedAccount(data.accounts[0].id.toString())
        }
      } else {
        console.error("Failed to fetch connected accounts")
        setConnectedAccounts([])
      }
    } catch (error) {
      console.error("Error fetching connected accounts:", error)
      setConnectedAccounts([])
    } finally {
      setIsLoadingAccounts(false)
    }
  }

  // Add function to handle account selection change
  const handleAccountChange = async (accountId: string) => {
    // Only update the local state for this posting session
    // DO NOT update the user's default account
    setSelectedAccount(accountId)
    console.log(`Selected account for this post: ${accountId}`)
  }

  const fetchUserProducts = async () => {
    setIsLoadingProducts(true)
    try {
      const { jwtToken, user } = getAuthDetails()

      const response = await fetch(`${baseUrl}/products/user/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          email: user?.user?.email,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setProducts(data.products)

        if (data.products.length > 0) {
          setSelectedProduct(data.products[0])
          setAllProduct(data.products)
          fetchProductHooks(data.products[0].id.toString())
        }
      } else {
        const data = await response.json()
        console.error("Failed to fetch products:", data.error)
      }
    } catch (error) {
      console.error("Error fetching products:", error)
    } finally {
      setIsLoadingProducts(false)
    }
  }

  // Update disabled state based on plan
  useEffect(() => {
    if (!hasRemainingVideos) {
      setDisabledPlan(true);
    } else {
      setDisabledPlan(false);
    }
  }, [hasRemainingVideos]);

  const fetchProductHooks = async (productId: string) => {
    setIsLoadingHooks(true)
    try {
      const { jwtToken, user } = getAuthDetails()

      const response = await fetch(`${baseUrl}/products/hooks/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          email: user?.user?.email,
          product_id: productId,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        const fetchedHooks = data.hooks || []
        setHooks(fetchedHooks)

        setCurrentHookIndex(0)

        if (fetchedHooks.length > 0) {
          setHookText(fetchedHooks[0].text)
        } else {
          setHookText("")
        }
      } else {
        const data = await response.json()
        console.error("Failed to fetch hooks:", data.error)
        setHooks([])
        setHookText("")
      }
    } catch (error) {
      console.error("Error fetching hooks:", error)
      setHooks([])
      setHookText("")
    } finally {
      setIsLoadingHooks(false)
    }
  }

  // Remove the undefined getCurrentPlan call - usePlan hook handles this

  useEffect(() => {
    fetchUserProducts()
  }, [baseUrl])

  useEffect(() => {
    const fetchDemos = async () => {
      try {
        setIsLoading(true)
        const jwtToken = localStorage.getItem("jwtToken") || "{}"
        const user = JSON.parse(localStorage.getItem("user") || "{}")

        const res = await fetch(`${baseUrl}/get-all-demos-by-id/`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${jwtToken}`,
          },
          body: JSON.stringify({
            email: user?.user?.email,
            latest: true,
          }),
        })

        if (!res.ok) {
          throw new Error("Failed to fetch demos")
        }

        const data = await res.json()
        console.log("Fetched demos:", data.demos)
        setDemos(data.demos || [])
      } catch (error) {
        console.error("Error fetching demos:", error)
        setDemos([])
      } finally {
        setIsLoading(false)
      }
    }

    fetchDemos()
  }, [baseUrl])

  const getData = async (endpoint: string, method: "images" | "videos") => {
    try {
      setIsLoadingVideos(true)
      localStorage.removeItem("selectedImageId")
      const user = JSON.parse(localStorage.getItem("user") || "{}")
      const jwtToken = localStorage.getItem("jwtToken") || "{}"
      const res = await fetch(`${baseUrl}/get-all-ugc-videos/`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${jwtToken}` },
        body: JSON.stringify({ email: user?.user?.email }),
      })

      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`)
      const data = await res.json()

      if (method === "videos") {
        setDemoVideos(data.videos || [])
        setGeneratingVideos((prev) =>
          prev.filter((video) => video.status === "generating" || video.status === "pending"),
        )
      }
    } catch (err) {
      console.error(`Error fetching ${method}`, err)
    } finally {
      setIsLoadingVideos(false)
    }
  }

  const hasPendingVideo = () => {
    return generatingVideos.some((video) => video.status === "pending" || video.status === "generating")
  }

  const updateLocalStorage = (
    videos: { id: string; status: "generating" | "pending" | "completed"; url?: string; task_id?: string }[],
  ) => {
    const videosToStore = videos.filter((video) => video.status === "generating" || video.status === "pending")

    if (videosToStore.length > 0) {
      localStorage.setItem("generatingVideos", JSON.stringify(videosToStore))
      console.log("Updated localStorage with videos:", videosToStore)
    } else {
      localStorage.removeItem("generatingVideos")
      console.log("Removed generatingVideos from localStorage")
    }
  }

  const pollVideoStatus = async (taskId: number, tempId: string) => {
    try {
      const jwtToken = localStorage.getItem("jwtToken") || "{}"

      const intervalId = setInterval(async () => {
        let statusData: any

        try {
          const statusRes = await fetch(`${baseUrl}/check-ad-video-status/${taskId}/`, {
            method: "GET",
            headers: {
              Authorization: `Bearer ${jwtToken}`,
            },
          })

          if (!statusRes.ok) {
            // Check if it's a 404 error with "Media not found"
            if (statusRes.status === 404) {
              const errorData = await statusRes.json()
              if (errorData.error === "Media not found") {
                console.log("Media not found for task:", taskId, "- stopping polling")
                clearInterval(intervalId)

                // Remove the video from generating list
                setGeneratingVideos((prev: any) => {
                  const updated = prev.filter((video: any) => video.id !== tempId)
                  updateLocalStorage(updated)
                  return updated
                })

                return
              }
            }
            throw new Error("Failed to check video status")
          }

          statusData = await statusRes.json()
          console.log("Video status:", statusData)
        } catch (error) {
          console.error("Error checking video status:", error)
          // Don't clear interval for network errors, continue polling
          return
        }

        if (statusData.status === "SUCCEEDED") {
          clearInterval(intervalId)

          setGeneratingVideos((prev: any) => {
            const videoToUpdate = prev.find((v: any) => v.id === tempId)

            if (!videoToUpdate) {
              console.log("Video not found in state:", tempId)
              return prev
            }

            console.log("Updating video status to completed:", tempId)

            const updated = prev.map((video: any) =>
              video.id === tempId
                ? { ...video, status: "completed", url: statusData.video_url, task_id: undefined }
                : video,
            )

            updateLocalStorage(updated)

            return updated
          })
        } else if (statusData.status === "PENDING") {
          setGeneratingVideos((prev: any) => {
            const updated = prev.map((video: any) => (video.id === tempId ? { ...video, status: "pending" } : video))

            updateLocalStorage(updated)

            return updated
          })
        } else if (statusData.status === "FAILED") {
          clearInterval(intervalId)

          setGeneratingVideos((prev: any) => {
            const updated = prev.filter((video: any) => video.id !== tempId)

            updateLocalStorage(updated)

            return updated
          })

        }
      }, 10000)

      return () => clearInterval(intervalId)
    } catch (error) {
      console.error("Error polling video status:", error)
      setGeneratingVideos((prev: any) => {
        const updated = prev.filter((video: any) => video.id !== tempId)

        updateLocalStorage(updated)

        return updated
      })
    }
  }

  useEffect(() => {
    getData("get-all-demos-by-id", "videos")
  }, [])

  useEffect(() => {
    const fetchAvatars = async () => {
      try {
        setIsLoadingAvatars(true)
        const jwtToken = localStorage.getItem("jwtToken") || "{}"
        const user = JSON.parse(localStorage.getItem("user") || "{}")

        const res = await fetch(`${baseUrl}/get-all-default-avatars/`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${jwtToken}`,
          },
        })

        if (!res.ok) {
          throw new Error("Failed to fetch avatars")
        }

        const data = await res.json()
        console.log("Fetched default avatars:", data.default_avatars)
        setAvatars(data.default_avatars || [])
      } catch (error) {
        console.error("Error fetching avatars:", error)
        setAvatars([])
      } finally {
        setIsLoadingAvatars(false)
      }
    }

    fetchAvatars()
  }, [baseUrl])

  useEffect(() => {
    const fetchUgc = async () => {
      try {
        setIsLoadingUgc(true)
        const jwtToken = localStorage.getItem("jwtToken") || "{}"
        const user = JSON.parse(localStorage.getItem("user") || "{}")

        const res = await fetch(`${baseUrl}/get-all-ugc/`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${jwtToken}`,
          },
          body: JSON.stringify({
            email: user?.user?.email,
          }),
        })

        if (!res.ok) {
          throw new Error("Failed to fetch ugc videos")
        }

        const data = await res.json()
        console.log("Fetched ugc videos:", data.avatars)
        setUgc(data.avatars || [])
      } catch (error) {
        console.error("Error fetching ugc videos:", error)
        setUgc([])
      } finally {
        setIsLoadingUgc(false)
      }
    }

    fetchUgc()
  }, [baseUrl])

  useEffect(() => {
    const fetchAvatarsUploads = async () => {
      try {
        setIsLoadingUploads(true)
        const jwtToken = localStorage.getItem("jwtToken") || "{}"
        const user = JSON.parse(localStorage.getItem("user") || "{}")

        const res = await fetch(`${baseUrl}/get-all-uploaded-videos-by-id/`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${jwtToken}`,
          },
          body: JSON.stringify({
            email: user?.user?.email,
          }),
        })

        if (!res.ok) {
          throw new Error("Failed to fetch avatars")
        }

        const data = await res.json()
        console.log("Fetched uploaded videos:", data.uploaded_videos)
        setAvatarsUploads(data.uploaded_videos || [])
      } catch (error) {
        console.error("Error fetching avatars:", error)
        setAvatarsUploads([])
      } finally {
        setIsLoadingUploads(false)
      }
    }

    fetchAvatarsUploads()
  }, [baseUrl])

  useEffect(() => {
    fetchConnectedAccounts()
  }, [baseUrl])

  useEffect(() => {
    if (isSoundModalOpen) {
      fetchTiktokSounds()
      if (soundModalTab === "uploaded") {
        fetchUserAudioFiles()
      }
    } else {
      // Stop all audio when modal closes
      stopAllAudio()
    }
  }, [isSoundModalOpen, baseUrl])

  useEffect(() => {
    if (isSoundModalOpen && soundModalTab === "uploaded") {
      fetchUserAudioFiles()
    }
  }, [soundModalTab, isSoundModalOpen, baseUrl])

  const goToNextHook = () => {
    if (hooks.length > 0) {
      const nextIndex = (currentHookIndex + 1) % hooks.length
      setCurrentHookIndex(nextIndex)
      setHookText(hooks[nextIndex].text)
    }
  }

  const goToPreviousHook = () => {
    if (hooks.length > 0) {
      const prevIndex = (currentHookIndex - 1 + hooks.length) % hooks.length
      setCurrentHookIndex(prevIndex)
      setHookText(hooks[prevIndex].text)
    }
  }

  useEffect(() => {
    const storedGeneratingVideos = localStorage.getItem("generatingVideos")
    console.log("Initial localStorage:", storedGeneratingVideos)

    if (storedGeneratingVideos) {
      try {
        const parsedVideos = JSON.parse(storedGeneratingVideos)
        console.log("Parsed videos from localStorage:", parsedVideos)

        const activeGeneratingVideos = parsedVideos.filter(
          (video: any) => video.status === "generating" || video.status === "pending",
        )

        if (activeGeneratingVideos.length > 0) {
          console.log("Restoring active videos:", activeGeneratingVideos)
          setGeneratingVideos(activeGeneratingVideos)

          activeGeneratingVideos.forEach((video: any) => {
            if (video.task_id) {
              console.log("Resuming polling for task:", video.task_id)
              pollVideoStatus(video.task_id, video.id)
            }
          })
        } else {
          localStorage.removeItem("generatingVideos")
        }
      } catch (error) {
        console.error("Error parsing stored videos:", error)
        localStorage.removeItem("generatingVideos")
      }
    }
  }, [])

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        setError(null)
      }, 5000)

      return () => clearTimeout(timer)
    }
  }, [error])

  useEffect(() => {
    console.log("Current generatingVideos state:", generatingVideos)
  }, [generatingVideos])

  // Posts a video to TikTok using the selected account for this specific post
  // This does NOT change the user's default account preference
  const postVideo = async (videoId: string) => {
    try {
      const jwtToken = localStorage.getItem("jwtToken") || "{}"
      const user = JSON.parse(localStorage.getItem("user") || "{}")

      // Use the selected account from the modal
      const selectedAccountId = selectedAccount !== "no-account" ? selectedAccount : null

      const res = await fetch(`${baseUrl}/post-ugc-video/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          ugc_video_id: videoId,
          email: user?.user?.email,
          caption: caption,
          selected_account_id: selectedAccountId,// Send the selected account ID to backend
          type: publishNow
        }),
      })

      let data;
      try {
        data = await res.json();
      } catch (jsonError) {
        console.error("Failed to parse JSON response:", jsonError);
        showNotification('Error', 'Server returned invalid response. Please try again.', 'error');
        return;
      }

      if (res.status === 429) {
        // Show rate limit notification
        showNotification('Rate limit exceeded', 'TikTok API limit reached. Please try again later.', 'warning');
        return;
      }

      if (res.status === 403) {
        // Handle TikTok API restrictions (spam risk, etc.)
        let errorMessage = data.error || 'TikTok publishing is currently blocked. Please try again later or use the mobile app.';

        // Try to parse detailed error information if available
        if (data.details) {
          try {
            const details = JSON.parse(data.details);
            if (details.error && details.error.message) {
              errorMessage = details.error.message;
            }
          } catch (e) {
            // If parsing fails, use the original error message
            console.log('Could not parse error details:', e);
          }
        }

        showNotification('Publishing Blocked', errorMessage, 'warning');
        if (errorMessage === "spam_risk_too_many_pending_share") {
          showNotification('Publishing Blocked', 'Limit Reached, Max 5 videos allow,  please share the pending videos first', 'warning');
        }
        return;
      }

      if (res.status === 500) {
        // Handle server errors
        showNotification('Server Error', data.error || 'Internal server error occurred. Please try again later.', 'error');
        return;
      }

      if (!res.ok) {
        // Show generic error for other status codes
        if (data.details) {
          try {
            const parsed = JSON.parse(data.details);

            const errorMessage =
              parsed?.error?.message ||
              parsed?.error?.code ||
              `Request failed with status ${res.status}`;
            console.log("called......")
            showNotification("Error", errorMessage, "error");
            if (errorMessage === "spam_risk_too_many_pending_share") {
              showNotification('Publishing Blocked', 'Limit Reached, Max 5 videos allow,  please share the pending videos first', 'warning');
            }
            return;
          } catch (e) {
            // Fallback in case JSON parsing fails
            showNotification(
              "Error",
              data.error || `Request failed with status ${res.status}`,
              "error"
            );
            return;
          }
        }
        showNotification('Error', data.detials || `Request failed with status ${res.status}`, 'error');
        return;
      }

      // Success - use the actual message from API response
      showNotification('Success', data.message || 'Video posted successfully!', 'success');
      console.log("UGC video posted successfully:", data.message)

      //getData("get-all-demos-by-id", "videos")
    } catch (error) {
      console.error("Error publishing video:", error)
      showNotification('Error', 'Network error occurred', 'error');
    }
  }

  const handleProductSelect = (product: Product) => {
    setSelectedProduct(product)
    fetchProductHooks(product.id.toString())
    setDropdownOpen(false)
  }

  // TikTok Modal Functions
  const openTikTokModal = (videoId: string) => {
    const index = allProduct.findIndex((product) => product.id === videoId)
    if (index !== -1) {
      setCaption(allProduct[index].description)
    } else {
      setCaption("")
      console.warn("No matching product found for videoId:", videoId)
    }

    setSelectedVideoForPublish(videoId)
    setIsModalOpen(true)
    // Reset form when opening modal
    setVisibility("public")
    setAllowComment(true)
    setAllowDuet(true)
    setAllowStitch(true)
    setDiscloseContent(false)
    setAgreeToTerms(false)
  }

  const handleTikTokPublish = async () => {
    if (!agreeToTerms) {
      showNotification('Error', 'Please agree to TikTok\'s Music Usage Confirmation', 'error')
      return
    }

    if (!selectedVideoForPublish) {
      showNotification('Error', 'No video selected for publishing', 'error')
      return
    }

    setIsTikTokPublishing(true)

    try {
      // Call the existing postVideo function
      await postVideo(selectedVideoForPublish)

      // Close modal and reset states
      setIsModalOpen(false)
      setSelectedVideoForPublish(null)

      // Success notification is handled in postVideo function
    } catch (error) {
      console.error("Error publishing to TikTok:", error)
      showNotification('Error', 'Failed to publish video to TikTok. Please try again.', 'error')
    } finally {
      setIsTikTokPublishing(false)
    }
  }

  const handleAudioUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (files && files.length > 0) {
      const file = files[0]

      // Check if file is an audio file
      if (!file.type.startsWith('audio/')) {
        showNotification('Error', 'Please select an audio file', 'error')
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
        const { jwtToken, user } = getAuthDetails()

        const formData = new FormData()
        formData.append('email', user?.user?.email || '')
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

          showNotification('Success', 'Audio file uploaded successfully!', 'success')
        } else {
          const errorData = await response.json()
          console.error("Failed to upload audio:", errorData)

          // Remove the failed upload
          setUploadedSounds(prev => prev.filter(sound => sound.id !== tempId))
          showNotification('Error', errorData.error || 'Failed to upload audio file', 'error')
        }
      } catch (error) {
        console.error("Error uploading audio:", error)

        // Remove the failed upload
        setUploadedSounds(prev => prev.filter(sound => sound.id !== tempId))
        showNotification('Error', 'Network error occurred while uploading', 'error')
      }
    }
  }

  const handleDeleteSound = async (soundId: string) => {
    // Check if deleting a server-side audio file
    if (soundId.startsWith('server-')) {
      const audioId = soundId.replace('server-', '')

      try {
        const { jwtToken, user } = getAuthDetails()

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
          if (selectedSound === soundId) {
            setSelectedSound(null)
            setSelectedSoundName("")
          }

          // Refresh the user audio files list from server
          await fetchUserAudioFiles()

          showNotification('Success', 'Audio file deleted successfully!', 'success')
        } else {
          const errorData = await response.json()
          console.error("Failed to delete audio:", errorData)
          showNotification('Error', errorData.error || 'Failed to delete audio file', 'error')
        }
      } catch (error) {
        console.error("Error deleting audio:", error)
        showNotification('Error', 'Network error occurred while deleting', 'error')
      }
    } else {
      // Handle local uploaded sounds (existing functionality)
      setUploadedSounds(prev => prev.filter(sound => sound.id !== soundId))

      // Clear selection if the deleted file was selected
      if (selectedSound === soundId) {
        setSelectedSound(null)
        setSelectedSoundName("")
      }

      showNotification('Success', 'Audio file deleted successfully!', 'success')
    }
  }

  const handleEditSound = (soundId: string, currentName: string) => {
    setEditingSoundId(soundId)
    setEditingSoundName(currentName)
  }

  const handleSaveEdit = async () => {
    if (editingSoundName.trim() === '') {
      showNotification('Error', 'Audio name cannot be empty', 'error')
      return
    }

    // Check if editing a server-side audio file
    if (editingSoundId && editingSoundId.startsWith('server-')) {
      const audioId = editingSoundId.replace('server-', '')
      setIsUpdatingAudio(editingSoundId)

      try {
        const { jwtToken, user } = getAuthDetails()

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
          if (selectedSound === editingSoundId) {
            setSelectedSoundName(data.name)
          }

          // Clear editing state immediately
          setEditingSoundId(null)
          setEditingSoundName("")
          setIsUpdatingAudio(null)

          // Refresh the user audio files list from server
          await fetchUserAudioFiles()

          // Show success notification
          showNotification('Success', 'Audio name updated successfully!', 'success')
        } else {
          const errorData = await response.json()
          console.error("Failed to update audio:", errorData)
          showNotification('Error', errorData.error || 'Failed to update audio name', 'error')
          setIsUpdatingAudio(null)
        }
      } catch (error) {
        console.error("Error updating audio:", error)
        showNotification('Error', 'Network error occurred while updating', 'error')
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
      showNotification('Success', 'Audio name updated successfully!', 'success')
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
          showNotification('Error', 'Failed to play audio', 'error')
        })
      }
    } catch (error) {
      console.error("Error creating audio element:", error)
      setIsAudioLoader("")
      showNotification('Error', 'Failed to play audio', 'error')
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
      const { jwtToken, user } = getAuthDetails()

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
      const { jwtToken, user } = getAuthDetails()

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

  const getCurrentVideoUrl = () => {
    if (!selectedVideoForPublish) return null

    // Check in completed generating videos first
    const generatingVideo = generatingVideos.find(
      (video) => video.id === selectedVideoForPublish && video.status === "completed",
    )
    if (generatingVideo?.url) return generatingVideo.url

    // Check in demo videos
    const demoVideo = demovideos.find((video) => video.id === selectedVideoForPublish)
    if (demoVideo?.url) return demoVideo.url

    return null
  }

  return (
    <>
      <div className="w-full p-4">
        <h1 className="text-2xl font-semibold text-gray-800 mb-4">Create UGC ads</h1>

        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Card className="bg-gray-50 border-gray-200">
          <CardContent className="p-6 flex flex-col lg:flex-row gap-6">
            <div className="w-full lg:w-7/12 space-y-6">
              {/* Hook Section */}
              <div className="space-y-2">
                <div className="flex items-center">
                  <span className="font-medium text-gray-800">1. Hook</span>

                  {/* Product dropdown */}
                  <div className="ml-2">
                    <Popover open={dropdownOpen} onOpenChange={setDropdownOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="h-8 px-3 text-sm flex items-center gap-1"
                          disabled={isLoadingProducts}
                        >
                          {isLoadingProducts ? (
                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-500 border-t-transparent"></div>
                          ) : selectedProduct ? (
                            selectedProduct.name
                          ) : (
                            "Select product"
                          )}
                          <ChevronDown className="h-4 w-4 ml-1" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[200px] p-0">
                        <div className="max-h-[300px] overflow-y-auto">
                          {products.map((product) => (
                            <button
                              key={product.id}
                              className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-100 ${selectedProduct?.id === product.id ? "bg-blue-50 text-blue-600 font-medium" : ""
                                }`}
                              onClick={() => handleProductSelect(product)}
                            >
                              {product.name}
                            </button>
                          ))}
                        </div>
                      </PopoverContent>
                    </Popover>
                  </div>

                  <span className="ml-auto text-gray-500 text-sm">
                    {isLoadingHooks ? (
                      <div className="h-4 w-8 bg-gray-300 rounded animate-pulse"></div>
                    ) : (
                      hooks.length > 0 ? `${currentHookIndex + 1}/${hooks.length}` : "0/0"
                    )}
                  </span>
                </div>

                <div className="relative bg-white rounded-full p-6 shadow-sm">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2">
                    <button onClick={goToPreviousHook} disabled={isLoadingHooks}>
                      <ChevronLeft className={`h-5 w-5 ${isLoadingHooks ? 'text-gray-200' : 'text-gray-400'}`} />
                    </button>
                  </div>

                  {/* Editable hook text */}
                  {isLoadingHooks ? (
                    <div className="text-center px-8">
                      <div className="h-6 bg-gray-300 rounded animate-pulse mx-auto w-3/4"></div>
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={hookText}
                      onChange={(e) => setHookText(e.target.value)}
                      className="text-center px-8 text-gray-800 bg-transparent w-full focus:outline-none"
                    />
                  )}

                  <div className="absolute right-4 top-1/2 -translate-y-1/2">
                    <button onClick={goToNextHook} disabled={isLoadingHooks}>
                      <ChevronRight className={`h-5 w-5 ${isLoadingHooks ? 'text-gray-200' : 'text-gray-400'}`} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Avatar Section */}
              <div className="space-y-2">
                <div className="flex items-center">
                  <span className="font-medium text-blue-500">2. AI avatar</span>
                </div>

                <Tabs defaultValue="default">
                  <div className="flex items-center justify-between mb-2">
                    <TabsList className="bg-transparent h-auto p-0 space-x-4">
                      <TabsTrigger
                        value="default"
                        className="px-0 data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:text-gray-900 text-gray-500"
                      >
                        Default
                      </TabsTrigger>
                      <TabsTrigger
                        value="my-ugc"
                        className="px-0 data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:text-gray-900 text-gray-500"
                      >
                        My UGC
                      </TabsTrigger>
                      <TabsTrigger
                        value="uploads"
                        className="px-0 data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:text-gray-900 text-gray-500"
                      >
                        Uploads
                      </TabsTrigger>
                    </TabsList>
                  </div>

                  <TabsContent value="default" className="mt-0">
                    <div className="grid grid-cols-10 gap-2 h-[400px] overflow-y-auto pt-2 pl-2">
                      {isLoadingAvatars ? (
                        // Show loading placeholders
                        Array.from({ length: 40 }).map((_, index) => (
                          <div key={index} className="w-[80px] h-[80px] bg-gray-300 rounded-lg animate-pulse" />
                        ))
                      ) : avatars.length > 0 ? (
                        avatars.map((avatar, index) => (
                          <button
                            key={index}
                            className={`rounded-lg overflow-hidden w-[80px] h-[80px] ${selectedAvatar === index ? "ring-2 ring-blue-500" : ""}`}
                            onClick={() => {
                              setSelectedAvatar(index)
                              setSelectedUgc(-1) // clear UGC selection
                            }}
                          >
                            {/* Check if the avatar is a video file (e.g., .mp4) */}
                            {avatar.url ? (
                              <video
                                src={avatar.url}
                                className="w-[80px] h-[80px] object-cover"
                                muted
                                loop
                                playsInline
                              />
                            ) : (
                              // If it's not a video, fallback to an image (or placeholder)
                              <img
                                alt={`Avatar ${index + 1}`}
                                src={avatar.url || "/placeholder.svg?height=80&width=80"}
                                width={80}
                                height={80}
                                className="w-[80px] h-[80px] object-cover"
                              />
                            )}
                          </button>
                        ))
                      ) : (
                        // Show empty state
                        <div className="col-span-10 flex items-center justify-center text-gray-500 py-8">
                          <div className="text-center">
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
                              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                              <circle cx="9" cy="7" r="4" />
                              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                            </svg>
                            <p className="text-sm">No default avatars available</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </TabsContent>

                  <TabsContent value="my-ugc" className="mt-0">
                    <div className="grid grid-cols-10 gap-2 h-[400px] overflow-y-auto pt-2 pl-2">
                      {isLoadingUgc ? (
                        // Show loading placeholders
                        Array.from({ length: 40 }).map((_, index) => (
                          <div key={index} className="w-[80px] h-[80px] bg-gray-300 rounded-lg animate-pulse" />
                        ))
                      ) : ugc.length > 0 ? (
                        ugc.map((avatar, index) => (
                          <button
                            key={index}
                            className={`rounded-lg overflow-hidden w-[80px] h-[80px] ${selectedUgc === index ? "ring-2 ring-blue-500" : ""}`}
                            onClick={() => {
                              setSelectedUgc(index)
                              setSelectedAvatar(-1) // clear UGC selection
                            }}
                          >
                            {/* Check if the avatar is a video file (e.g., .mp4) */}
                            {avatar.url ? (
                              <video
                                src={avatar.url}
                                className="w-[80px] h-[80px] object-cover"
                                muted
                                loop
                                playsInline
                              />
                            ) : (
                              // If it's not a video, fallback to an image (or placeholder)
                              <img
                                alt={`Avatar ${index + 1}`}
                                src={avatar.url || "/placeholder.svg?height=80&width=80"}
                                width={80}
                                height={80}
                                className="w-[80px] h-[80px] object-cover"
                              />
                            )}
                          </button>
                        ))
                      ) : (
                        // Show empty state
                        <div className="col-span-10 flex items-center justify-center text-gray-500 py-8">
                          <div className="text-center">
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
                              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                              <circle cx="9" cy="7" r="4" />
                              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                            </svg>
                            <p className="text-sm">No UGC videos available</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </TabsContent>

                  <TabsContent value="uploads" className="mt-0">
                    <div className="grid grid-cols-10 gap-2 h-[400px] overflow-y-auto pt-2 pl-2">
                      {isLoadingUploads ? (
                        // Show loading placeholders
                        Array.from({ length: 40 }).map((_, index) => (
                          <div key={index} className="w-[80px] h-[80px] bg-gray-300 rounded-lg animate-pulse" />
                        ))
                      ) : avatarsuploads.length > 0 ? (
                        avatarsuploads.map((avatar, index) => (
                          <button
                            key={index}
                            className={`rounded-lg overflow-hidden w-[80px] h-[80px] ${selectedUploaded === index ? "ring-2 ring-blue-500" : ""}`}
                            onClick={() => {
                              setSelectedUploaded(index)
                              setSelectedAvatar(-1) // clear avatar selection
                              setSelectedUgc(-1) // clear UGC selection
                            }}
                          >
                            {/* Check if the avatar is a video file */}
                            {avatar.url ? (
                              <video
                                src={avatar.url}
                                className="w-[80px] h-[80px] object-cover"
                                muted
                                loop
                                playsInline
                              />
                            ) : (
                              // Fallback to Image if it's not a video
                              <Image
                                src={avatar.url || "/placeholder.svg?height=80&width=80"}
                                alt={`Avatar ${index + 1}`}
                                width={80}
                                height={80}
                                className="w-[80px] h-[80px] object-cover"
                              />
                            )}
                          </button>
                        ))
                      ) : (
                        // Show empty state
                        <div className="col-span-10 flex items-center justify-center text-gray-500 py-8">
                          <div className="text-center">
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
                              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                              <polyline points="7,10 12,15 17,10" />
                              <line x1="12" y1="15" x2="12" y2="3" />
                            </svg>
                            <p className="text-sm">No uploaded videos available</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </TabsContent>
                </Tabs>
              </div>

              {/* Demos Section */}
              <div className="space-y-2">
                <div className="flex items-center">
                  <span className="font-medium text-gray-800">3. Demos</span>
                </div>

                <div className="flex gap-2 overflow-x-auto pb-2 pt-2">
                  <button
                    className="w-14 h-24 bg-gray-300 rounded-lg flex flex-col items-center justify-center"
                    onClick={() => setSelectedDemo(0)}
                  >
                    <X className="h-4 w-4 text-gray-500" />
                    <span className="text-xs text-gray-500 mt-1 block">None</span>
                  </button>

                  {isLoading ? (
                    Array.from({ length: 6 }).map((_, index) => (
                      <div key={index} className="w-14 h-24 bg-gray-300 rounded-lg animate-pulse" />
                    ))
                  ) : demos.length > 0 ? (
                    demos.map((demo, index) => (
                      <button
                        key={demo.id || index}
                        className={`w-14 h-24 bg-gray-300 rounded-lg overflow-hidden ${selectedDemo === index + 1 ? "ring-2 ring-blue-500" : ""
                          }`}
                        onClick={() => setSelectedDemo(index + 1)}
                      >
                        <div className="w-full h-full flex items-center justify-center relative">
                          {/* Video element for thumbnail */}
                          <video
                            ref={(el) => {
                              if (el) videoRefs.current[index] = el
                            }}
                            src={demo.url}
                            className="w-full h-full object-cover"
                            muted
                            playsInline
                            onLoadedData={(e) => {
                              e.currentTarget.currentTime = 0.5
                            }}
                          />
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="w-full flex items-center justify-center text-gray-500 py-4">
                      <div className="text-center">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="h-8 w-8 mx-auto mb-2 text-gray-300"
                        >
                          <polygon points="23,7 16,12 23,17 23,7" />
                          <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
                        </svg>
                        <p className="text-sm">No demos found</p>
                        <p className="text-xs text-gray-400">Add some demos to get started</p>
                      </div>
                    </div>
                  )}

                  <button
                    onClick={handleClick}
                    className="w-14 h-24 bg-gray-300 rounded-lg flex items-center justify-center"
                  >
                    <Plus className="h-4 w-4 text-gray-500" />
                  </button>
                </div>
              </div>
            </div>

            {/* Preview Section */}
            <div className="w-full lg:w-5/12 flex flex-col gap-4">
              <div className="relative bg-gray-200 rounded-lg overflow-hidden h-[700px]">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-[350px] h-[700px] bg-gray-800 relative overflow-hidden">
                    {selectedItem ? (
                      selectedItem.url ? (
                        <video
                          src={selectedItem.url || "/placeholder-video.mp4"}
                          width={350}
                          height={700}
                          className="w-full h-full object-cover"
                          muted
                          loop
                          playsInline
                          autoPlay
                        />
                      ) : (
                        <Image
                          src={selectedItem.url || "/placeholder.svg?height=700&width=350"}
                          alt="Preview"
                          width={350}
                          height={700}
                          className="w-full h-full object-cover"
                        />
                      )
                    ) : (
                      <Image
                        src="/placeholder.svg?height=700&width=350"
                        alt="Preview"
                        width={350}
                        height={700}
                        className="w-full h-full object-cover"
                      />
                    )}
                    <div
                      className={`absolute inset-0 flex ${getJustifyClass(selected as "top" | "middle" | "bottom")} justify-center
    ${selected === "bottom" ? "pb-16" : ""}
    ${selected === "top" ? "pt-16" : ""}
  `}
                    >
                      <div className="text-center text-white p-4 max-w-[320px]">
                        <div
                          className="text-1xl font-bold"
                          style={{
                            textShadow: `
          -1px -1px 0 #000,
          1px -1px 0 #000,
          -1px  1px 0 #000,
          1px  1px 0 #000
        `,
                          }}
                        >
                          {hookText
                            .split(" ")
                            .reduce((acc: string[], word) => {
                              const lastLine = acc[acc.length - 1] || "";
                              if ((lastLine + " " + word).trim().length <= 30) {
                                acc[acc.length - 1] = (lastLine + " " + word).trim();
                              } else {
                                acc.push(word);
                              }
                              return acc;
                            }, [""])
                            .map((line, idx) => (
                              <p
                                key={idx}
                                className="font-bold"
                                style={{
                                  fontSize: "1.32rem",
                                  textShadow: `
                -1px -1px 0 #000,
                1px -1px 0 #000,
                -1px  1px 0 #000,
                1px  1px 0 #000
              `,
                                }}
                              >
                                {line}
                              </p>
                            ))}
                        </div>
                      </div>
                    </div>


                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                      {buttons.map((btn) => (
                        <button
                          key={btn.id}
                          onClick={() => setSelected(btn.id)}
                          className={`inline-flex items-center justify-center gap-2 border border-input shadow-sm h-8 rounded-md px-3 text-xs transition-colors ${selected === btn.id
                            ? "bg-white text-black"
                            : "bg-background opacity-50 hover:bg-accent hover:text-accent-foreground"
                            }`}
                        >
                          {btn.icon}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1 bg-white text-gray-700 border-gray-300 hover:bg-gray-50 py-2 rounded-md flex items-center justify-center gap-2"
                  disabled={disabledPlan}
                  onClick={() => setIsSoundModalOpen(true)}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4"
                  >
                    <path d="M9 18V5l12-2v13" />
                    <circle cx="6" cy="18" r="3" />
                    <circle cx="18" cy="16" r="3" />
                  </svg>
                  {selectedSoundName || "Sound"}
                </Button>
                {disabledPlan ? (
                  <Button className="flex-1 bg-gray-800 text-white cursor-not-allowed py-2 rounded-md" disabled>
                    Subscription required to use
                  </Button>
                ) : (
                  <Button
                    className="flex-1 bg-[#0F8BFF] hover:bg-blue-300 text-white py-2 rounded-md"
                    disabled={hasPendingVideo() || disabledPlan}
                    onClick={async () => {
                      // Check if there's already a video in PENDING state
                      if (hasPendingVideo()) {
                        setError("There is already one video in generation. Try again later!")
                        return
                      }

                      // Generate a temporary ID for tracking this video generation
                      const tempId = `temp-${Date.now()}`
                      try {
                        const jwtToken = localStorage.getItem("jwtToken") || "{}"
                        const user = JSON.parse(localStorage.getItem("user") || "{}")

                        // Add to generating videos with status "generating" initially
                        setGeneratingVideos((prev) => {
                          const updated = [
                            ...prev,
                            {
                              id: tempId,
                              status: "generating" as const,
                            },
                          ]

                          updateLocalStorage(updated)

                          return updated
                        })

                        const requestBody = {
                          email: user?.user?.email,
                          hook: hookText,
                          alignment: selected,
                          avatar_url:
                            selectedAvatar >= 0 && avatars[selectedAvatar]
                              ? avatars[selectedAvatar].url
                              : selectedUgc >= 0 && ugc[selectedUgc]
                                ? ugc[selectedUgc].url
                                : selectedUploaded >= 0 && avatarsuploads[selectedUploaded]
                                  ? avatarsuploads[selectedUploaded].url
                                  : "",
                          demo_url: demos[selectedDemo - 1]?.url || "",
                          ...(selectedSound && selectedSound.startsWith('tiktok-') && {
                            sound_id: parseInt(selectedSound.replace('tiktok-', ''))
                          }),
                          ...(selectedSound && selectedSound.startsWith('server-') && {
                            user_audio_id: parseInt(selectedSound.replace('server-', ''))
                          })
                        }



                        const res = await fetch(`${baseUrl}/create-ugc-video/`, {
                          method: "POST",
                          headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${jwtToken}`,
                          },
                          body: JSON.stringify(requestBody),
                        })

                        if (res.status === 429) {
                          const errorData = await res.json()
                          showNotification('Rate limit exceeded', errorData.error || 'There is already one video in generation. Try again later!', 'warning')

                          setGeneratingVideos((prev) => {
                            const updated = prev.filter((video) => video.id !== tempId)
                            updateLocalStorage(updated)
                            return updated
                          })

                          return
                        }

                        if (!res.ok) {
                          const errorData = await res.json()

                          setGeneratingVideos((prev) => {
                            const updated = prev.filter((video) => video.id !== tempId)
                            updateLocalStorage(updated)
                            return updated
                          })

                          showNotification('Error', errorData.error || 'Failed to create video. Please try again.', 'error')
                          return
                        }

                        const data = await res.json()
                        console.log("Video creation response:", data)

                        if (data.task_id) {
                          setGeneratingVideos((prev) => {
                            const updated = prev.map((video) =>
                              video.id === tempId ? { ...video, task_id: data.task_id } : video,
                            )

                            updateLocalStorage(updated)

                            return updated
                          })

                          pollVideoStatus(data.task_id, tempId)
                        }
                      } catch (error) {
                        console.error("Error creating video:", error)
                        setGeneratingVideos((prev) => {
                          const updated = prev.filter((video) => video.id !== tempId)

                          updateLocalStorage(updated)

                          return updated
                        })

                        showNotification('Error', 'Network error occurred', 'error')
                      }
                    }}
                  >
                    Create
                  </Button>
                )}
              </div>
              {hasPendingVideo() && (
                <p className="text-sm text-orange-600 text-center">
                  Please wait for the current video to finish processing before creating a new one.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
        <div className="mb-4 flex items-center justify-between mt-5">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            My Videos<span className="text-gray-500">({demovideos.length + generatingVideos.length})</span>
          </h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {isLoadingVideos ? (
            // Show loading placeholders for videos
            Array.from({ length: 12 }).map((_, index) => (
              <div key={`loading-video-${index}`} className="relative rounded-lg overflow-hidden bg-gray-100 aspect-[9/16]">
                <div className="w-full h-full bg-gray-300 animate-pulse"></div>
              </div>
            ))
          ) : (
            <>
              {/* Videos being generated */}
              {generatingVideos
                .sort((a, b) => {
                  // Sort by creation time (most recent first)
                  // Extract timestamp from tempId format: temp-{timestamp}
                  const getTimestamp = (id: string) => {
                    const match = id.match(/temp-(\d+)/)
                    return match ? parseInt(match[1]) : 0
                  }
                  return getTimestamp(b.id) - getTimestamp(a.id)
                })
                .map((video) => (
                  <div key={video.id} className="relative rounded-lg overflow-hidden bg-gray-100 aspect-[9/16]">
                    {/* Video status: {video.status} */}

                    {video.status === "generating" ? (
                      <div className="w-full h-full flex flex-col items-center justify-center p-4">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mb-2"></div>
                        <p className="text-sm text-center text-gray-600">Generating video...</p>
                      </div>
                    ) : video.status === "pending" ? (
                      <div className="w-full h-full flex flex-col items-center justify-center p-4">
                        <div className="animate-pulse rounded-full h-12 w-12 bg-orange-500 mb-2"></div>
                        <p className="text-sm text-center text-gray-600">Video processing...</p>
                      </div>
                    ) : video.status === "completed" && video.url ? (
                      <video
                        src={video.url}
                        controls
                        className="w-full h-full object-cover"
                        key={`video-${video.id}`} // Force re-render when URL changes
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <p className="text-sm text-center text-gray-600">Unknown status: {video.status}</p>
                      </div>
                    )}

                    {video.status === "completed" && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          openTikTokModal(video.id)
                        }}
                        className="absolute top-2 right-2 z-10 bg-black/50 p-1 rounded-full hover:bg-black/70"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 48 48"
                          fill="currentColor"
                          className="h-4 w-4 text-white"
                        >
                          <path d="M36.4 13.3c-3 0-5.7-1.4-7.5-3.6v14.6c0 6.5-5.2 11.8-11.7 11.8S5.5 30.8 5.5 24.3c0-6.5 5.2-11.8 11.7-11.8 1.5 0 2.9.3 4.2.8v5.1a7.3 7.3 0 0 0-4.2-1.3c-4 0-7.2 3.3-7.2 7.2 0 4 3.2 7.2 7.2 7.2 4 0 7.2-3.3 7.2-7.2V5h5.3c.5 4.6 4.2 8.2 8.8 8.6v5.7z" />
                        </svg>
                      </button>
                    )}

                  </div>
                ))}

              {/* Existing videos */}
              {demovideos.map(({ id, url }) => (
                <div key={id} className="relative rounded-lg overflow-hidden bg-gray-100 aspect-[9/16]">
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      openTikTokModal(id)
                    }}
                    className="absolute top-2 right-2 z-10 bg-black/50 p-1 rounded-full hover:bg-black/70"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 48 48"
                      fill="currentColor"
                      className="h-4 w-4 text-white"
                    >
                      <path d="M36.4 13.3c-3 0-5.7-1.4-7.5-3.6v14.6c0 6.5-5.2 11.8-11.7 11.8S5.5 30.8 5.5 24.3c0-6.5 5.2-11.8 11.7-11.8 1.5 0 2.9.3 4.2.8v5.1a7.3 7.3 0 0 0-4.2-1.3c-4 0-7.2 3.3-7.2 7.2 0 4 3.2 7.2 7.2 7.2 4 0 7.2-3.3 7.2-7.2V5h5.3c.5 4.6 4.2 8.2 8.8 8.6v5.7z" />
                    </svg>
                  </button>
                  <video src={url} controls className="w-full h-full object-cover" />
                </div>
              ))}
            </>
          )}
        </div>
      </div>

      {/* TikTok Publishing Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-4xl w-full h-[90vh] p-0 overflow-hidden">
          <div className="flex h-full">
            {/* Video Preview Section */}
            <div className="w-1/2 bg-black flex items-center justify-center relative">
              <div className="w-[473px] h-[859px] bg-black rounded-lg overflow-hidden relative">
                {getCurrentVideoUrl() ? (
                  <video src={getCurrentVideoUrl()!} className="w-full h-full object-cover" controls muted loop />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-purple-900 to-blue-900 flex items-center justify-center">
                    <div className="text-center text-white p-6">
                      <p className="text-xl font-bold leading-tight">
                        Video Preview
                        <br />
                        Not Available
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Form Section */}
            <div className="w-1/2 p-6 overflow-y-auto max-h-[90vh]">
              <DialogHeader className="mb-6">
                <DialogTitle className="text-xl font-semibold text-gray-800">Publish to TikTok</DialogTitle>
              </DialogHeader>

              <div className="space-y-6">
                {/* Select Account */}
                <div>
                  <Label className="text-sm font-medium text-gray-900 mb-2 block">Select account</Label>
                  {/* Note: This selection is only for this post, it does not change the user's default account */}
                  <Select value={selectedAccount} onValueChange={handleAccountChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {isLoadingAccounts ? (
                        <SelectItem value="loading" disabled>Loading accounts...</SelectItem>
                      ) : connectedAccounts.length > 0 ? (
                        connectedAccounts.map((account) => (
                          <SelectItem key={account.id} value={account.id.toString()}>
                            {account.username}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="no-account" disabled>No accounts connected</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div className="p-2 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-900" >Publish Immediately</span>
                    <Switch checked={publishNow} onCheckedChange={setPublishNow} className="data-[state=checked]:bg-orange-600 data-[state=unchecked]:bg-gray-200" />
                  </div>

                  {publishNow ? (
                    <Label className="text-xs font-medium text-gray-500 block">
                      Will publish to TikTok Feed
                    </Label>
                  ) : (
                    <Label className="text-xs font-medium text-gray-500 block">
                      Will send to TikTok as Draft
                    </Label>
                  )}
                </div>

                {/* Caption */}
                <div>
                  <Label className="text-sm font-medium text-gray-900 mb-2 block ">Caption</Label>
                  <Textarea
                    placeholder="Add a title that describes your video"
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    className="min-h-[100px] resize-none"
                    maxLength={150}
                  />
                  {/* <div className="text-xs text-gray-500 mt-1 text-right">{caption.length}/150</div> */}
                </div>

                {/* Who can view this video */}
                <div>
                  <Label className="text-sm font-medium text-gray-900 mb-2 block">Who can view this video</Label>
                  {allowAnotherBrand && (
                    <Label className="text-xs font-medium block text-orange-500 mb-2">
                      Branded content visibility cannot be set to private
                    </Label>
                  )}
                  <Select value={visibility} onValueChange={setVisibility}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="public">Public</SelectItem>
                      <SelectItem value="friends">Friends Only</SelectItem>
                      <SelectItem
                        value="private"
                        disabled={allowAnotherBrand}
                        className={allowAnotherBrand ? "opacity-50 cursor-not-allowed" : ""}
                      >
                        Private
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Allow users to */}
                <div>
                  <Label className="text-sm font-medium text-gray-900 mb-3 block">Allow users to</Label>
                  <div className="flex items-center space-x-4 ">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="comment"
                        checked={allowComment}
                        onCheckedChange={(checked) => setAllowComment(checked === true)}
                        className="data-[state=checked]:bg-blue-600 data-[state=checked]:text-white rounded-none"
                      />
                      <Label htmlFor="comment" className="text-sm text-gray-600">
                        Comment
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="duet"
                        checked={allowDuet}
                        onCheckedChange={(checked) => setAllowDuet(checked === true)}
                        className="data-[state=checked]:bg-blue-600 data-[state=checked]:text-white rounded-none"
                      />
                      <Label htmlFor="duet" className="text-sm text-gray-600">
                        Duet
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="stitch"
                        checked={allowStitch}
                        onCheckedChange={(checked) => setAllowStitch(checked === true)}
                        className="data-[state=checked]:bg-blue-600 data-[state=checked]:text-white rounded-none"
                      />
                      <Label htmlFor="stitch" className="text-sm text-gray-600">
                        Stitch
                      </Label>
                    </div>
                  </div>
                </div>

                {/* Disclose video content */}
                <div className="flex items-center justify-between">

                  <div>
                    <Label className="text-sm font-medium text-gray-900">Disclose video content</Label>
                    {(allowPersonalBrand && !allowAnotherBrand) && (
                      <div>
                        <Label htmlFor="terms" className="text-xs text-gray-500 leading-relaxed ">
                          Your photo/video will be labeled as 'Promotional <br />content'
                        </Label>
                      </div>
                    )}

                    {((!allowPersonalBrand && allowAnotherBrand) || (allowPersonalBrand && allowAnotherBrand)) && (
                      <div>
                        <Label htmlFor="terms" className="text-xs text-gray-500 leading-relaxed ">
                          Your photo/video will be labeled as 'Paid partnership'
                        </Label>
                      </div>
                    )}
                  </div>

                  <Switch checked={discloseContent} onCheckedChange={setDiscloseContent} className="data-[state=checked]:bg-orange-600 data-[state=unchecked]:bg-gray-200" />
                </div>


                {discloseContent && (

                  <div className="flex flex-col ">
                    <div className="flex items-start gap-2 p-2">
                      <Checkbox
                        id="personalBrand"
                        checked={allowPersonalBrand}
                        onCheckedChange={(checked) => setAllowPersonalBrand(checked === true)}
                        className="data-[state=checked]:bg-blue-600 data-[state=checked]:text-white mt-1 rounded-none"
                      />
                      <div>
                        <Label
                          htmlFor="personalBrand"
                          className="text-sm font-medium text-gray-800"

                        >
                          Your Brand
                        </Label>
                        <p className="text-xs text-gray-600 mt-1">
                          You are promoting yourself or your own business.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2 p-2">
                      <Checkbox
                        id="anotherBrand"
                        checked={allowAnotherBrand}
                        disabled={visibility === "private"}
                        onCheckedChange={(checked) => setAllowAnotherBrand(checked === true)}
                        className="data-[state=checked]:bg-blue-600 data-[state=checked]:text-white mt-1 rounded-none disabled:bg-gray-200 
        disabled:text-gray-400 
        disabled:opacity-50 
        disabled:cursor-not-allowed"
                      />
                      <div>
                        <Label
                          htmlFor="anotherBrand"
                          className="text-sm font-medium text-gray-800"
                        >
                          Branded Content
                        </Label>
                        <p className="text-xs text-gray-600 mt-1">
                          You are promoting another brand or a third party.
                        </p>

                        {visibility === "private" && (<div className=" pt-1">
                          <Label htmlFor="terms" className="text-xs text-red-500 leading-relaxed">
                            Visibility for branded content can't be private.
                          </Label>
                        </div>)}
                      </div>
                    </div>


                    <hr className="mt-3" />
                  </div>

                )}
                {!allowPersonalBrand && !allowAnotherBrand &&
                  discloseContent && ( // <--- Logical AND for the second condition
                    <div className="pl-6 pt-1">
                      <Label htmlFor="terms" className="text-xs text-red-500 leading-relaxed">
                        You need to indicate if your content promotes yourself, a third party, or both.
                      </Label>
                    </div>
                  )
                }

                {/* Branded Content Policy */}
                {discloseContent && allowAnotherBrand && (
                  <div className="flex items-start space-x-2 pl-3 ">
                    <Checkbox
                      id="terms"
                      checked={brandedToTerms}
                      onCheckedChange={(checked) => setAgreeToBrandedTerms(checked === true)}
                      className="data-[state=checked]:bg-blue-600 data-[state=checked]:text-white mt-0.5 rounded-none"
                    />
                    <Label htmlFor="terms" className="text-xs text-gray-600 leading-relaxed">
                     By posting, you agree to TikTok's {" "}
                      <a href="https://www.tiktok.com/legal/page/global/bc-policy/en" className="text-gray-600  underline cursor-pointer">Branded Content Policy</a>
                    </Label>
                  </div>
                )}
                {(!discloseContent || allowPersonalBrand || allowAnotherBrand) && (
                  <div className="flex items-start space-x-2 pl-3">
                    <Checkbox
                      id="terms"
                      checked={agreeToTerms}
                      onCheckedChange={(checked) => setAgreeToTerms(checked === true)}
                      className="data-[state=checked]:bg-blue-600 data-[state=checked]:text-white mt-0.5 rounded-none"
                    />
                    <Label htmlFor="terms" className="text-xs text-gray-600 leading-relaxed">
                      By posting, you agree to TikTok's {" "}
                      <a href="https://www.tiktok.com/legal/page/global/music-usage-confirmation/en" className="text-gray-450 underline cursor-pointer">Music Usage Confirmation</a>
                    </Label>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="space-y-3">
                  <Button
                    onClick={handleTikTokPublish}
                    className="w-full bg-[#0F8BFF] hover:bg-[#00000] text-white font-medium py-3"
                    disabled={!agreeToTerms || isTikTokPublishing}
                  >
                    {isTikTokPublishing ? (
                      <div className="flex items-center justify-center gap-2">
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                        Publishing...
                      </div>
                    ) : (
                      "Publish to TikTok"
                    )}
                  </Button>
                  <Button onClick={() => setIsModalOpen(false)} variant="outline" className="w-full">
                    Close
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog >

      {/* Sound Selection Modal */}
      < Dialog open={isSoundModalOpen} onOpenChange={setIsSoundModalOpen} >
        <DialogContent className="max-w-2xl w-full max-h-[80vh] p-0 overflow-hidden [&>button]:hidden">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <DialogTitle className="text-xl font-semibold text-gray-800">Choose background music</DialogTitle>
              <button
                onClick={() => setIsSoundModalOpen(false)}
                className="h-8 w-8 flex items-center justify-center hover:bg-gray-100 rounded-md transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex space-x-1 mb-6">
              <button
                onClick={() => {
                  setSoundModalTab("templates")
                  // Clear any uploaded sound selection when switching to templates
                  if (selectedSound && selectedSound.startsWith('server-')) {
                    setSelectedSound(null)
                    setSelectedSoundName("")
                  }
                }}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${soundModalTab === "templates"
                  ? "bg-gray-100 text-gray-900"
                  : "text-gray-500 hover:text-gray-700"
                  }`}
              >
                Templates
              </button>
              <button
                onClick={() => {
                  setSoundModalTab("uploaded")
                  // Clear any template sound selection when switching to uploaded
                  if (selectedSound && selectedSound.startsWith('tiktok-')) {
                    setSelectedSound(null)
                    setSelectedSoundName("")
                  }
                }}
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
              <div className="grid grid-cols-3 gap-4 max-h-[400px] overflow-y-auto px-2 py-2">
                {/* No Sound Option */}
                <div
                  className={`relative cursor-pointer rounded-lg overflow-hidden ${selectedSound === "no-sound" ? "ring-2 ring-blue-500" : ""
                    }`}
                  onClick={() => {
                    setSelectedSound("no-sound")
                    setSelectedSoundName("No Sound")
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
                  Array.from({ length: 12 }).map((_, index) => (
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
                      className={`relative cursor-pointer rounded-lg overflow-hidden ${selectedSound === `tiktok-${sound.id}` ? "ring-2 ring-blue-500 bg-blue-50" : ""
                        }`}
                      onClick={() => {
                        setSelectedSound(`tiktok-${sound.id}`)
                        setSelectedSoundName(sound.name)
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
                  <div className="col-span-3 text-center py-8 text-gray-500">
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
            ) : (
              <div className="space-y-4">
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
                <div className="space-y-3">
                  {/* Currently uploading files */}
                  {uploadedSounds.map((sound) => (
                    <div
                      key={sound.id}
                      className={`bg-white border border-gray-200 rounded-lg p-4 cursor-pointer ${selectedSound === sound.id ? "ring-2 ring-blue-500 bg-blue-50" : ""
                        }`}
                      onClick={() => {
                        if (!sound.isUploading) {
                          setSelectedSound(sound.id)
                          setSelectedSoundName(sound.name)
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
                        className={`bg-white border border-gray-200 rounded-lg p-4 cursor-pointer ${selectedSound === `server-${audioFile.id}` ? "ring-2 ring-blue-500 bg-blue-50" : ""
                          }`}
                        onClick={() => {
                          setSelectedSound(`server-${audioFile.id}`)
                          setSelectedSoundName(audioFile.name)
                        }}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center relative group">
                            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-200 flex items-center justify-center z-30">
                              <div className={`transition-opacity duration-200 ${'opacity-0 group-hover:opacity-100'
                                }`}>
                                {isAudioLoader === `server-${audioFile.id}` ? (
                                  <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-black"></div>
                                  </div>
                                ) :
                                  (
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
                            {isAudioLoader === `server-${audioFile.id}` ? (
                              <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-black"></div>
                              </div>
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
        </DialogContent>
      </Dialog >
    </>
  )
}