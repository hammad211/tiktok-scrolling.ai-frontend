"use client"

import { useState, useEffect, useRef } from "react"
import { ChevronLeft, ChevronRight, Plus, X, AlertCircle, ChevronDown } from 'lucide-react'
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
  
  // Add state for connected TikTok accounts
  const [connectedAccounts, setConnectedAccounts] = useState<any[]>([])
  const [isLoadingAccounts, setIsLoadingAccounts] = useState(false)

  const selectedItem =
    selectedAvatar >= 0 && avatars[selectedAvatar]
      ? avatars[selectedAvatar]
      : selectedUgc >= 0 && ugc[selectedUgc]
        ? ugc[selectedUgc]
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

          console.error("Video generation failed")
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
        const jwtToken = localStorage.getItem("jwtToken") || "{}"
        const user = JSON.parse(localStorage.getItem("user") || "{}")

        const res = await fetch(`${baseUrl}/get-all-avatars/`, {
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
        console.log("Fetched avatars:", data.avatars)
        setAvatars(data.avatars || [])
      } catch (error) {
        console.error("Error fetching avatars:", error)
        setAvatars([])
      }
    }

    fetchAvatars()
  }, [baseUrl])

  useEffect(() => {
    const fetchUgc = async () => {
      try {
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
      }
    }

    fetchUgc()
  }, [baseUrl])

  useEffect(() => {
    const fetchAvatarsUploads = async () => {
      try {
        const jwtToken = localStorage.getItem("jwtToken") || "{}"
        const user = JSON.parse(localStorage.getItem("user") || "{}")

        const res = await fetch(`${baseUrl}/get-all-avatars-by-id/`, {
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
        console.log("Fetched avatars:", data.avatars)
        setAvatarsUploads(data.avatars || [])
      } catch (error) {
        console.error("Error fetching avatars:", error)
        setAvatarsUploads([])
      }
    }

    fetchAvatarsUploads()
  }, [baseUrl])

  useEffect(() => {
    fetchConnectedAccounts()
  }, [baseUrl])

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
      console.log("hii here")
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
          selected_account_id: selectedAccountId // Send the selected account ID to backend
        }),
      })
      
      const data = await res.json()
      
      if (res.status === 429) {
        // Show rate limit notification
        showNotification('Rate limit exceeded', 'TikTok API limit reached. Please try again later.', 'warning');
        return;
      }
      
      if (!res.ok) {
        // Show generic error
        showNotification('Error', data.error || 'Failed to post video', 'error');
        return;
      }
      
      // Success
      showNotification('Success', 'Video posted successfully!', 'success');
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
                              className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-100 ${
                                selectedProduct?.id === product.id ? "bg-blue-50 text-blue-600 font-medium" : ""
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
                    {hooks.length > 0 ? `${currentHookIndex + 1}/${hooks.length}` : "0/0"}
                  </span>
                </div>

                <div className="relative bg-white rounded-full p-6 shadow-sm">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2">
                    <button onClick={goToPreviousHook}>
                      <ChevronLeft className="h-5 w-5 text-gray-400" />
                    </button>
                  </div>

                  {/* Editable hook text */}
                  <input
                    type="text"
                    value={hookText}
                    onChange={(e) => setHookText(e.target.value)}
                    className="text-center px-8 text-gray-800 bg-transparent w-full focus:outline-none"
                  />

                  <div className="absolute right-4 top-1/2 -translate-y-1/2">
                    <button onClick={goToNextHook}>
                      <ChevronRight className="h-5 w-5 text-gray-400" />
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
                      {avatars.length > 0
                        ? avatars.map((avatar, index) => (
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
                        : // Show loading placeholders
                          Array.from({ length: 40 }).map((_, index) => (
                            <div key={index} className="w-[80px] h-[80px] bg-gray-300 rounded-lg animate-pulse" />
                          ))}
                    </div>
                  </TabsContent>

                  <TabsContent value="my-ugc" className="mt-0">
                    <div className="grid grid-cols-10 gap-2 h-[400px] overflow-y-auto pt-2 pl-2">
                      {ugc.length > 0
                        ? ugc.map((avatar, index) => (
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
                        : // Show loading placeholders
                          Array.from({ length: 40 }).map((_, index) => (
                            <div key={index} className="w-[80px] h-[80px] bg-gray-300 rounded-lg animate-pulse" />
                          ))}
                    </div>
                  </TabsContent>

                  <TabsContent value="uploads" className="mt-0">
                    <div className="grid grid-cols-10 gap-2 h-[400px] overflow-y-auto pt-2 pl-2">
                      {avatarsuploads.length > 0
                        ? avatarsuploads.map((avatar, index) => (
                            <button
                              key={index}
                              className={`rounded-lg overflow-hidden w-[80px] h-[80px] ${selectedAvatar === index ? "ring-2 ring-blue-500" : ""}`}
                              onClick={() => setSelectedAvatar(index)}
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
                        : // Show loading placeholders
                          Array.from({ length: 40 }).map((_, index) => (
                            <div key={index} className="w-[80px] h-[80px] bg-gray-300 rounded-lg animate-pulse" />
                          ))}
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
                        className={`w-14 h-24 bg-gray-300 rounded-lg overflow-hidden ${
                          selectedDemo === index + 1 ? "ring-2 ring-blue-500" : ""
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
                      No demos found. Add some demos to get started.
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
                          className={`inline-flex items-center justify-center gap-2 border border-input shadow-sm h-8 rounded-md px-3 text-xs transition-colors ${
                            selected === btn.id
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
              {disabledPlan ? (
                <Button className="bg-gray-800 text-white cursor-not-allowed py-2 rounded-md w-full" disabled>
                  Subscription required to use
                </Button>
              ) : (
                <Button
                  className="bg-[#0F8BFF] hover:bg-blue-300 text-white py-2 rounded-md w-full"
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

                      const res = await fetch(`${baseUrl}/create-ugc-video/`, {
                        method: "POST",
                        headers: {
                          "Content-Type": "application/json",
                          Authorization: `Bearer ${jwtToken}`,
                        },
                        body: JSON.stringify({
                          email: user?.user?.email,
                          hook: hookText,
                          alignment: selected,
                          avatar_url:
                            selectedAvatar >= 0 && avatars[selectedAvatar]
                              ? avatars[selectedAvatar].url
                              : selectedUgc >= 0 && ugc[selectedUgc]
                                ? ugc[selectedUgc].url
                                : "",
                          demo_url: demos[selectedDemo - 1]?.url || "",
                        }),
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
          {/* Videos being generated */}
          {generatingVideos.map((video) => (
            <div key={video.id} className="relative rounded-lg overflow-hidden bg-gray-100 aspect-[9/16]">
              {/* Video status: {video.status} */}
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
            <div className="w-1/2 p-6 overflow-y-auto">
              <DialogHeader className="mb-6">
                <DialogTitle className="text-xl font-semibold text-gray-800">Publish to TikTok</DialogTitle>
              </DialogHeader>

              <div className="space-y-6">
                {/* Select Account */}
                <div>
                  <Label className="text-sm font-medium text-gray-700 mb-2 block">Select account</Label>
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

                {/* Caption */}
                <div>
                  <Label className="text-sm font-medium text-gray-700 mb-2 block">Caption</Label>
                  <Textarea
                    placeholder="Add a title that describes your video"
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    className="min-h-[100px] resize-none"
                    maxLength={150}
                  />
                  <div className="text-xs text-gray-500 mt-1 text-right">{caption.length}/150</div>
                </div>

                {/* Who can view this video */}
                <div>
                  <Label className="text-sm font-medium text-gray-700 mb-2 block">Who can view this video</Label>
                  <Select value={visibility} onValueChange={setVisibility}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="public">Public</SelectItem>
                      <SelectItem value="friends">Friends</SelectItem>
                      <SelectItem value="private">Private</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Allow users to */}
                <div>
                  <Label className="text-sm font-medium text-gray-700 mb-3 block">Allow users to</Label>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="comment" 
                        checked={allowComment} 
                        onCheckedChange={(checked) => setAllowComment(checked === true)} 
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
                      />
                      <Label htmlFor="stitch" className="text-sm text-gray-600">
                        Stitch
                      </Label>
                    </div>
                  </div>
                </div>

                {/* Disclose video content */}
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium text-gray-700">Disclose video content</Label>
                  <Switch checked={discloseContent} onCheckedChange={setDiscloseContent} />
                </div>

                {/* Music Usage Confirmation */}
                <div className="flex items-start space-x-2">
                  <Checkbox 
                    id="terms" 
                    checked={agreeToTerms} 
                    onCheckedChange={(checked) => setAgreeToTerms(checked === true)} 
                  />
                  <Label htmlFor="terms" className="text-xs text-gray-600 leading-relaxed">
                    I agree to TikTok's{" "}
                    <span className="text-blue-600 underline cursor-pointer">Music Usage Confirmation</span>
                  </Label>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3 pt-4">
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
      </Dialog>
    </>
  )
}