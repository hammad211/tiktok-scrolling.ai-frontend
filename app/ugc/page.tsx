"use client"

import { useState, useEffect, useRef } from "react"
import { ChevronLeft, ChevronRight, Plus, X } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import { useRouter } from "next/navigation"

interface Video {
  id: string
  url: string
}

export default function UGCAdCreator() {
  const router = useRouter()
  const [hookText, setHookText] = useState(
    "Imagine seeing what was trending a year ago, and what people are still advertising today?",
  )
  const handleClick = () => {
    router.push("/dashboard/settings")
  }
  const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL
  const [selectedAvatar, setSelectedAvatar] = useState(0)
  const [selectedDemo, setSelectedDemo] = useState(1)
  const [currentHookIndex, setCurrentHookIndex] = useState(0)
  const [demos, setDemos] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const videoRefs = useRef({})
  const [demovideos, setDemoVideos] = useState<Video[]>([])
  const [avatars, setAvatars] = useState([])
  const [avatarsuploads, setAvatarsUploads] = useState([])
  const [generatingVideos, setGeneratingVideos] = useState<
    { id: string; status: "generating" | "completed"; url?: string }[]
  >([])

  // Sample 10 hooks
  const hooks = [
    "Imagine seeing what was trending a year ago, and what people are still advertising today?",
    "What if you could predict next year's hottest trends?",
    "Discover the secret behind successful ad campaigns.",
    "How did some of the biggest brands capture the audience's attention last year?",
    "Ever wondered what ads made the biggest impact in 2023?",
    "Learn from past campaigns that changed the game forever.",
    "Get ahead of the curve with insights from last year's top ads.",
    "What made last year's ads so memorable? Let's find out.",
    "Unlock the power of old trends to create fresh ad strategies.",
    "The past holds the key to creating tomorrow's most powerful ads.",
  ]

  // Generate placeholder avatars (6 rows of 7 avatars)
  // const avatars = Array.from({ length: 40 }, (_, i) => `/placeholder.svg?height=20&width=20`)

  // Fetch demos when component mounts
  useEffect(() => {
    const fetchDemos = async () => {
      try {
        setIsLoading(true)
        // Get JWT token from localStorage or your auth context
        const jwtToken = localStorage.getItem("jwtToken") || "{}"
        // Get user from localStorage or your auth context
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
        // Set empty demos array in case of error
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
        // Clear the generatingVideos array since they should now be in demovideos
        setGeneratingVideos((prev) => prev.filter((video) => video.status === "generating"))
      }
    } catch (err) {
      console.error(`Error fetching ${method}`, err)
    }
  }

  useEffect(() => {
    getData("get-all-demos-by-id", "videos")
  }, [])

  // Fetch default avatars when component mounts
  useEffect(() => {
    const fetchAvatars = async () => {
      try {
        // Get JWT token from localStorage or your auth context
        const jwtToken = localStorage.getItem("jwtToken") || "{}"
        // Get user from localStorage or your auth context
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
        // Set empty avatars array in case of error
        setAvatars([])
      }
    }

    fetchAvatars()
  }, [baseUrl])

  // Fetch uploads avatars when component mounts
  useEffect(() => {
    const fetchAvatarsUploads = async () => {
      try {
        // Get JWT token from localStorage or your auth context
        const jwtToken = localStorage.getItem("jwtToken") || "{}"
        // Get user from localStorage or your auth context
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
        // Set empty avatars array in case of error
        setAvatarsUploads([])
      }
    }

    fetchAvatarsUploads()
  }, [baseUrl])

  // Handle click to navigate to the next hook
  const goToNextHook = () => {
    setCurrentHookIndex((prevIndex) => (prevIndex + 1) % hooks.length)
  }

  const goToPreviousHook = () => {
    setCurrentHookIndex((prevIndex) => (prevIndex - 1 + hooks.length) % hooks.length)
  }

  // Update the hook text when the index changes
  useEffect(() => {
    setHookText(hooks[currentHookIndex])
  }, [currentHookIndex])

  return (
    <div className="w-full p-4">
      <h1 className="text-2xl font-semibold text-gray-800 mb-4">Create UGC ads</h1>

      <Card className="bg-gray-50 border-gray-200">
        <CardContent className="p-6 flex flex-col lg:flex-row gap-6">
          <div className="w-full lg:w-7/12 space-y-6">
            {/* Hook Section */}
            <div className="space-y-2">
              <div className="flex items-center">
                <span className="font-medium text-gray-800">1. Hook</span>
                <span className="ml-auto text-gray-500 text-sm">{currentHookIndex + 1}/10</span>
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
                            onClick={() => setSelectedAvatar(index)}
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
                  <div className="h-[400px] flex items-center justify-center text-gray-500">
                    Your UGC avatars will appear here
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
                  // Show loading placeholders
                  Array.from({ length: 6 }).map((_, index) => (
                    <div key={index} className="w-14 h-24 bg-gray-300 rounded-lg animate-pulse" />
                  ))
                ) : demos.length > 0 ? (
                  // Show fetched demos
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
                            // Set the current time to 0.5 seconds to get a good thumbnail frame
                            e.currentTarget.currentTime = 0.5
                          }}
                        />
                      </div>
                    </button>
                  ))
                ) : (
                  // No demos found message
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
                  {avatars.length > 0 && selectedAvatar >= 0 && avatars[selectedAvatar] ? (
                    // Check if the selected avatar is a video file
                    avatars[selectedAvatar].url ? (
                      <video
                        src={avatars[selectedAvatar].url || "/placeholder-video.mp4"}
                        alt="Preview"
                        width={350}
                        height={700}
                        className="w-full h-full object-cover"
                        muted
                        loop
                        playsInline
                        autoPlay // Ensures the video plays automatically
                      />
                    ) : (
                      <Image
                        src={avatars[selectedAvatar].url || "/placeholder.svg?height=700&width=350"}
                        alt="Preview"
                        width={350}
                        height={700}
                        className="w-full h-full object-cover"
                      />
                    )
                  ) : (
                    // Fallback placeholder image for avatars
                    <Image
                      src="/placeholder.svg?height=700&width=350"
                      alt="Preview"
                      width={350}
                      height={700}
                      className="w-full h-full object-cover"
                    />
                  )}
                  <div className="absolute inset-0 flex items-center justify-center">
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
                        {hookText}
                      </p>
                    </div>
                  </div>

                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                    <div className="w-8 h-8 bg-white/80 rounded-md flex items-center justify-center">
                      <span className="text-xs">🔊</span>
                    </div>
                    <div className="w-8 h-8 bg-white/80 rounded-md flex items-center justify-center">
                      <span className="text-xs">≡</span>
                    </div>
                    <div className="w-8 h-8 bg-white/80 rounded-md flex items-center justify-center">
                      <span className="text-xs">👤</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <Button
              className="bg-orange-500 hover:bg-orange-600 text-white py-2 rounded-md w-full"
              onClick={async () => {
                try {
                  const jwtToken = localStorage.getItem("jwtToken") || "{}"
                  // Get user from localStorage or your auth context
                  const user = JSON.parse(localStorage.getItem("user") || "{}")

                  // Generate a temporary ID for tracking this video generation
                  const tempId = `temp-${Date.now()}`

                  // Add to generating videos with status "generating"
                  setGeneratingVideos((prev) => [
                    ...prev,
                    {
                      id: tempId,
                      status: "generating",
                    },
                  ])

                  const res = await fetch(`${baseUrl}/create-video/`, {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                      Authorization: `Bearer ${jwtToken}`,
                    },
                    body: JSON.stringify({
                      email: user?.user?.email,
                      hook: hookText,
                      avatar_url: avatars[selectedAvatar]?.url || "",
                      demo_url: demos[selectedDemo - 1]?.url || "",
                    }),
                  })

                  if (!res.ok) {
                    throw new Error("Failed to create video")
                  }

                  const data = await res.json()
                  console.log("Video creation response:", data)

                  // Update the generating video with completed status and URL
                  if (data.video_url) {
                    // Check if this URL already exists in demovideos to avoid duplicates
                    const urlExists = demovideos.some((video) => video.url === data.video_url)

                    if (!urlExists) {
                      setGeneratingVideos((prev) =>
                        prev.map((video) =>
                          video.id === tempId ? { ...video, status: "completed", url: data.video_url } : video,
                        ),
                      )
                    } else {
                      // If the URL already exists in demovideos, remove it from generatingVideos
                      setGeneratingVideos((prev) => prev.filter((video) => video.id !== tempId))
                    }

                    // Refresh the videos list
                    getData("get-all-demos-by-id", "videos")
                  }
                } catch (error) {
                  console.error("Error creating video:", error)
                  // Handle error state
                }
              }}
            >
              Create
            </Button>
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
            {video.status === "generating" ? (
              <div className="w-full h-full flex flex-col items-center justify-center p-4">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mb-2"></div>
                <p className="text-sm text-center text-gray-600">Generating video...</p>
              </div>
            ) : (
              <video src={video.url} controls className="w-full h-full object-cover" />
            )}
          </div>
        ))}

        {/* Existing videos */}
        {demovideos.map(({ id, url }) => (
          <div key={id} className="relative rounded-lg overflow-hidden bg-gray-100 aspect-[9/16]">
            <video src={url} controls className="w-full h-full object-cover" />
          </div>
        ))}
      </div>
    </div>
  )
}
