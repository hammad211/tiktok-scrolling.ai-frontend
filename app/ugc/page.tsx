"use client"

import { useState, useEffect, useRef } from "react"
import { ChevronLeft, ChevronRight, Plus, X, AlertCircle, Trash2, ChevronDown } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import Image from "next/image"
import { useRouter } from "next/navigation"

interface Video {
  id: string
  url: string
}

interface Product {
  id: number
  name: string
  description: string
}

interface Hook {
  id: number
  text: string
}

interface Plan {
  id: string;
  avatars: number;
  campaigns: number;
  videos: number;
  end_date: string;
  payment_method: string;
  plan: number;
  plan_amount: string;
  plan_interval: string;
  plan_name: string;
  start_date: string;
  status: string;
  stripe_customer_id: string;
  stripe_price_id: string;
  stripe_subscription_id: string;
  user: number;
}

export default function UGCAdCreator() {
  const router = useRouter()
  const [selected, setSelected] = useState("middle");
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
  ];
  const getJustifyClass = (alignment: 'top' | 'middle' | 'bottom') => {
    console.log("alignment: ", alignment)
    switch (alignment) {
      case 'top':
        return 'items-start';
      case 'middle':
        return 'items-center';
      case 'bottom':
        return 'items-end';
      default:
        return 'items-center';
    }
  };
  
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
  const videoRefs = useRef({})
  const [demovideos, setDemoVideos] = useState<Video[]>([])
  const [avatars, setAvatars] = useState<Array<{ id: string; url: string }>>([])
  const [ugc, setUgc] = useState<Array<{ id: string; url: string }>>([])
  const [avatarsuploads, setAvatarsUploads] = useState([])
  const [generatingVideos, setGeneratingVideos] = useState<
    { id: string; status: "generating" | "pending" | "completed"; url?: string; task_id?: string }[]
  >([])
  const [error, setError] = useState<string | null>(null)

  // New state for products and hooks
  const [products, setProducts] = useState<Product[]>([])
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [hooks, setHooks] = useState<Hook[]>([])
  const [isLoadingProducts, setIsLoadingProducts] = useState(false)
  const [isLoadingHooks, setIsLoadingHooks] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [userPlan, setUserPlan] = useState<Plan | null>(null)
  const [disabledPlan, setDisabledPlan] = useState(false)
  const selectedItem =
  selectedAvatar >= 0 && avatars[selectedAvatar]
    ? avatars[selectedAvatar]
    : selectedUgc >= 0 && ugc[selectedUgc]
    ? ugc[selectedUgc]
    : null;
  const getAuthDetails = () => {
    const jwtToken = localStorage.getItem("jwtToken") || "{}"
    const user = JSON.parse(localStorage.getItem("user") || "{}")
    return { jwtToken, user }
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

  const getCurrentPlan = async () => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
      const userData = JSON.parse(localStorage.getItem("user") || "{}");
      const jwtToken = localStorage.getItem("jwtToken") || "{}"

      const res = await fetch(`${baseUrl}/get-subscriptions-by-email/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${jwtToken}`
        },
        body: JSON.stringify({
          email: userData?.user?.email,
        }),
      });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const data = await res.json();
      setUserPlan(data.user_plan);
      if (userPlan?.videos === 0) {
        setDisabledPlan(true)
      }
    } catch (err) {
      if (!userPlan || userPlan?.videos === 0) {
        setDisabledPlan(true)
      }
      console.error("Error fetching current plan", err);
    }
  };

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

  useEffect(() => {
    getCurrentPlan()
  }, [])

  useEffect(() => {
    fetchUserProducts()
  }, [baseUrl])
  // const sampleHooks = [
  //   "Imagine seeing what was trending a year ago, and what people are still advertising today?",
  //   "What if you could predict next year's hottest trends?",
  //   "Discover the secret behind successful ad campaigns.",
  //   "How did some of the biggest brands capture the audience's attention last year?",
  //   "Ever wondered what ads made the biggest impact in 2023?",
  //   "Learn from past campaigns that changed the game forever.",
  //   "Get ahead of the curve with insights from last year's top ads.",
  //   "What made last year's ads so memorable? Let's find out.",
  //   "Unlock the power of old trends to create fresh ad strategies.",
  //   "The past holds the key to creating tomorrow's most powerful ads.",
  // ]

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
      const res = await fetch(`${baseUrl}/get-all-videos/`, {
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

  const updateLocalStorage = (videos: { id: string; status: "generating" | "pending" | "completed"; url?: string; task_id?: string }[]) => {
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
        const statusRes = await fetch(`${baseUrl}/check-ad-video-status/${taskId}/`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${jwtToken}`,
          },
        })

        if (!statusRes.ok) {
          throw new Error("Failed to check video status")
        }

        const statusData = await statusRes.json()
        console.log("Video status:", statusData)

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

  const deleteVideo = async (videoId: string) => {
    try {
      const jwtToken = localStorage.getItem("jwtToken") || "{}"

      const res = await fetch(`${baseUrl}/gallery/delete/${videoId}/`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
      })

      if (!res.ok) {
        throw new Error("Failed to delete video")
      }

      getData("get-all-demos-by-id", "videos")
    } catch (error) {
      console.error("Error deleting video:", error)
      setError("Failed to delete video. Please try again.")
    }
  }

  const handleProductSelect = (product: Product) => {
    setSelectedProduct(product)
    fetchProductHooks(product.id.toString())
    setDropdownOpen(false)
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
                              setSelectedAvatar(index);
                              setSelectedUgc(-1); // clear UGC selection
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
                              setSelectedUgc(index);
                              setSelectedAvatar(-1); // clear UGC selection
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
                        alt="Preview"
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
                        className={`absolute inset-0 flex ${getJustifyClass(selected)} justify-center
                          ${selected === "bottom" ? "pb-16" : ""}
                          ${selected === "top" ? "pt-16" : ""}
                        `}
                      >
                      <div className="text-center text-white p-4 max-w-[320px]">
                        <p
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
                            <p key={idx} className="font-bold" style={{
                              fontSize: "1.32rem",
                              textShadow: `
                                -1px -1px 0 #000,
                                1px -1px 0 #000,
                                -1px  1px 0 #000,
                                1px  1px 0 #000
                              `
                            }}>
                              {line}
                            </p>
                          ))}

                        </p>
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
                className="bg-orange-500 hover:bg-orange-600 text-white py-2 rounded-md w-full"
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
                          status: "generating",
                        },
                      ]

                      updateLocalStorage(updated)

                      return updated
                    })

                    const res = await fetch(`${baseUrl}/create-video/`, {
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
                      setError(errorData.error || "There is already one video in generation. Try again later!")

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

                      setError(errorData.error || "Failed to create video. Please try again.")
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

                    setError("Failed to create video. Please try again later.")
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
              {video.status === "completed" && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    deleteVideo(video.id)
                  }}
                  className="absolute top-2 right-2 z-10 bg-black/50 p-1 rounded-full hover:bg-black/70"
                >
                  <Trash2 className="h-4 w-4 text-white" />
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
                  deleteVideo(id)
                }}
                className="absolute top-2 right-2 z-10 bg-black/50 p-1 rounded-full hover:bg-black/70"
              >
                <Trash2 className="h-4 w-4 text-white" />
              </button>
              <video src={url} controls className="w-full h-full object-cover" />
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
