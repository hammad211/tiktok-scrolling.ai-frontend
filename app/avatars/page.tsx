"use client"

import type React from "react"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { ArrowRight, HelpCircle, Star, ChevronDown } from "lucide-react"
import Image from "next/image"
import { Textarea } from "@/components/ui/textarea"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

const examplePlaceholders = [
  "e.g. Indian girl, sunset in background",
  "e.g. Man walking dog in park",
  "e.g. Child playing with kite",
  "e.g. Person riding a bike on beach",
]

interface DashboardImage {
  id: string
  url: string
}

interface Video {
  id: string
  url: string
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

export default function DashboardPage() {
  const router = useRouter()
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const [placeholder, setPlaceholder] = useState("")
  const [index, setIndex] = useState(0)
  const [charIndex, setCharIndex] = useState(0)
  const [images, setImages] = useState<DashboardImage[]>([])
  const [videos, setVideos] = useState<Video[]>([])
  const [userPlan, setUserPlan] = useState<Plan | null>(null)
  const [disabledPlan, setDisabledPlan] = useState(false)
  const [selfieMode, setSelfieMode] = useState<"selfie" | "no-selfie">("selfie")
  const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleImageSelect = (imageId: string) => {
    if (imageId && imageId !== "loading") {
      localStorage.setItem("selectedImageId", imageId)
      router.push("/ugc-creator")
    }
  }

  const getData = async (endpoint: string, method: "images" | "videos") => {
    try {
      localStorage.removeItem("selectedImageId")
      const user = JSON.parse(localStorage.getItem("user") || "{}")
      const jwtToken = localStorage.getItem("jwtToken") || "{}"
      const res = await fetch(`${baseUrl}/${endpoint}/`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${jwtToken}` },
        body: JSON.stringify({ email: user?.user?.email, latest: true }),
      })

      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`)
      const data = await res.json()

      if (method === "images") {
        setImages(data.images || [])
      } else if (method === "videos") {
        setVideos(data.videos || [])
      }
    } catch (err) {
      console.error(`Error fetching ${method}`, err)
    }
  }

  useEffect(() => {
    getData("get-all-videos", "videos")
    getData("get-all-images", "images")
    getCurrentPlan()
  }, [])

  const getCurrentPlan = async () => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL
      const userData = JSON.parse(localStorage.getItem("user") || "{}")
      const jwtToken = localStorage.getItem("jwtToken") || "{}"

      const res = await fetch(`${baseUrl}/get-subscriptions-by-email/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          email: userData?.user?.email,
        }),
      })
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`)
      const data = await res.json()
      setUserPlan(data.user_plan)
      if (data.user_plan?.avatars === 0) {
        setDisabledPlan(true)
      }
    } catch (err) {
      console.error("Error fetching current plan", err)
      if (!userPlan) {
        setDisabledPlan(true)
      }
      else if (userPlan?.avatars === 0)
      {
        alert("Please Upgrade subscription to create more avatars!")
        setDisabledPlan(true)
      }
    }
  }

  const handleFileUpload = async (file: File) => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}")
      const userData = JSON.parse(localStorage.getItem("user") || "{}")
      const email = userData?.user?.email

      if (!email) {
        alert("User email not found. Please log in again.")
        return
      }

      const formData = new FormData()
      formData.append("email", email)
      formData.append("file", file)

      const loadingId = `loading-${Date.now()}`
      setImages((prev) => [{ id: loadingId, url: "loading" }, ...prev])

      const jwtToken = localStorage.getItem("jwtToken") || "{}"
      const res = await fetch(`${baseUrl}/upload-files/`, {
        method: "POST",
        body: formData,
        headers: {
          Authorization: `Bearer ${jwtToken}`,
        },
      })

      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`)
      setTimeout(() => {
        getData("get-all-images", "images")
      }, 1)
    } catch (error) {
      console.error("Error uploading file:", error)
      setImages((prev) => prev.filter((img) => img.url !== "loading"))
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFileUpload(file)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  const handleGenerate = async () => {
    const user = JSON.parse(localStorage.getItem("user") || "{}")
    const email = user.user?.email
    let prompt = textareaRef.current?.value.trim()

    if (!email || !prompt) {
      alert("Missing email or prompt.")
      return
    }

    if (selfieMode === "selfie") {
      prompt = `${prompt}, mode: Selfie`
    }

    const payload = {
      email,
      prompt,
      style: "realistic",
      aspect_ratio: "9:16",
    }

    const loadingId = `loading-${Date.now()}`
    setImages((prev) => [{ id: loadingId, url: "loading" }, ...prev])

    try {
      const jwtToken = localStorage.getItem("jwtToken") || "{}"
      const res = await fetch(`${baseUrl}/generate-image/`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${jwtToken}` },
        body: JSON.stringify(payload),
      })

      const data = await res.json()

      if (!res.ok) {
        setImages((prev) => prev.filter((img) => img.id !== loadingId))
        alert(data.error || "Failed to generate image")
        return
      }
      getData("get-all-images", "images")
    } catch (error) {
      console.error("Error generating image:", error)
      setImages((prev) => prev.filter((img) => img.id !== loadingId))
      alert("An error occurred while generating the image")
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleGenerate()
    }
  }

  const handleUploadClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click()
    }
  }

  useEffect(() => {
    const currentText = examplePlaceholders[index]
    if (charIndex < currentText.length) {
      const timeout = setTimeout(() => {
        setPlaceholder((prev) => prev + currentText[charIndex])
        setCharIndex((prev) => prev + 1)
      }, 60)
      return () => clearTimeout(timeout)
    } else {
      const timeout = setTimeout(() => {
        setPlaceholder("")
        setCharIndex(0)
        setIndex((prev) => (prev + 1) % examplePlaceholders.length)
      }, 2000)
      return () => clearTimeout(timeout)
    }
  }, [charIndex, index])

  return (
    <div className="flex min-h-screen flex-1 flex-col bg-white p-6">
      <div className="mb-8 flex justify-end">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <span>What is this tool?</span>
          <Button variant="ghost" size="icon" className="h-6 w-6 rounded-full">
            <HelpCircle className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="mx-auto w-full max-w-2xl mt-60">
        <h1 className="mb-6 text-center text-2xl font-semibold text-gray-800">What is the person doing?</h1>

        <div className="relative mb-2">
          <Textarea
            className="rounded-md border border-gray-300 pl-4 pr-12 text-gray-700 shadow-sm resize-none overflow-hidden whitespace-nowrap"
            placeholder={placeholder}
            ref={textareaRef}
            rows={1}
            onKeyDown={handleKeyDown}
            style={{
              whiteSpace: "nowrap",
              textOverflow: "ellipsis",
            }}
          />
          <Button
            className="absolute right-1 top-1 h-8 w-8 rounded-md bg-gray-200 p-0 hover:bg-gray-300"
            aria-label="Submit"
            onClick={handleGenerate}
            disabled={disabledPlan}
          >
            <ArrowRight className="h-4 w-4 text-gray-600" />
          </Button>
        </div>

        {/* Selfie Mode Dropdown */}
        <div className="mb-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="w-32 justify-between text-sm text-gray-600 border-gray-300">
                {selfieMode === "selfie" ? "Selfie" : "No selfie"}
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-32">
              <DropdownMenuItem onClick={() => setSelfieMode("selfie")} className="text-sm">
                Selfie
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSelfieMode("no-selfie")} className="text-sm">
                No selfie
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="mb-6 flex items-center justify-between text-sm">
          <span
            className="text-gray-500 cursor-pointer hover:text-gray-700"
            onClick={() => fileInputRef.current?.click()}
          >
            or upload a photo
          </span>
          <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
        </div>

        <div>
          {disabledPlan && (
            <Card className="mx-auto border border-blue-300 square-2xl p-4 bg-blue-50 shadow-md">
              <p className="text-blue-500 text-center text-lg">
                <span className="font-semibold">Upgrade Plan</span> to use UGC Avatar Generator.
              </p>
            </Card>
          )}
        </div>

        <div className="mb-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-medium text-gray-800">Recent photos</h2>
            <Button
              variant="link"
              className="text-sm text-gray-500 hover:text-gray-700"
              onClick={() => router.push("/ugc-creator")}
            >
              View photos
            </Button>
          </div>

          <div className="grid grid-cols-7 gap-2">
          {images
            .slice(0, images.some((img) => img.url === "loading") ? 7 : images.length)
            .map(({ id, url }) => (
              <div
                key={id}
                className="aspect-square overflow-hidden rounded-md bg-gray-100 flex items-center justify-center group relative cursor-pointer"
                onClick={() => url !== "loading" && handleImageSelect(id)}
              >
                {url === "loading" ? (
                  <span className="text-sm text-gray-500 animate-pulse">Generating...</span>
                ) : (
                  <>
                    <Image
                      src={url || "/placeholder.svg"}
                      alt={`Recent photo ${id}`}
                      width={80}
                      height={80}
                      className="h-full w-full object-cover transform transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition duration-300"></div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mb-4 flex items-center justify-between mt-60">
        <h2 className="text-lg font-medium text-gray-800">Recent Videos</h2>
        <Button variant="ghost" size="sm" className="flex items-center gap-1 text-sm text-gray-500">
          <Star className="h-4 w-4" />
          Show favorites
        </Button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {videos.map(({ id, url }) => (
          <div key={id} className="relative rounded-lg overflow-hidden bg-gray-100 aspect-[9/16]">
            <video src={url} controls className="w-full h-full object-cover" />
          </div>
        ))}
      </div>
    </div>
  )
}
