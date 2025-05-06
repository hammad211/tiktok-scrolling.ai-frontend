"use client";

import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { ArrowRight, HelpCircle, Star } from "lucide-react"
import Image from "next/image"
import { Textarea } from "@/components/ui/textarea"

const examplePlaceholders = [
  "e.g. Indian girl, sunset in background",
  "e.g. man walking dog in park",
  "e.g. child playing with kite",
  "e.g. person riding a bike on beach",
]

interface Image {
  id: string;
  url: string;
}

interface Video {
  id: string;
  url: string;
}
export default function DashboardPage() {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [placeholder, setPlaceholder] = useState("")
  const [index, setIndex] = useState(0)
  const [charIndex, setCharIndex] = useState(0)
  const [images, setImages] = useState<Image[]>([])
  const [videos, setVideos] = useState<Video[]>([])

  const getVideos = async () => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL
      const user = JSON.parse(localStorage.getItem("user") || "{}")
      const res = await fetch(`${baseUrl}/get-all-videos/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: user?.user?.email,
        }),
      })
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`)
      const response = await res.json()
      console.log("videos", response.videos)
      setVideos(response.videos || [])
    } catch (err) {
      console.error("Error fetching videos", err)
    }
  }

  useEffect(() => {
    getVideos()
  }, [])

  const getImages = async () => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL
      const user = JSON.parse(localStorage.getItem("user") || "{}")
      const res = await fetch(`${baseUrl}/get-all-images/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: user?.user?.email,
          latest: true,
        }),
      })
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`)
      const response = await res.json()
      setImages(response.images || [])
      console.log("Images data:", response)
    } catch (err) {
      console.error("Error fetching images", err)
    }
  }

  useEffect(() => {
    getImages()
  }, [])

  const handleGenerate = async () => {
    const user = JSON.parse(localStorage.getItem("user") || "{}")
    const email = user.user?.email
    const prompt = textareaRef.current?.value.trim()

    if (!email || !prompt) {
      alert("Missing email or prompt.")
      return
    }

    const payload = {
      email,
      prompt,
      style: "realistic",
      aspect_ratio: "1:1",
    }

    const loadingId = `loading-${Date.now()}`
    setImages(prev => [{ id: loadingId, url: "loading" }, ...prev.slice(0, -1)])

    try {
      const res = await fetch("http://192.168.4.142:8000/api/generate-image/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      await getImages()
    } catch (error) {
      console.error("Error generating image:", error)
      setImages(prev => prev.filter(img => img.id !== loadingId))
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
            className="rounded-md border border-gray-300 pl-4 pr-12 text-gray-700 shadow-sm"
            placeholder={placeholder}
            ref={textareaRef}
            rows={2}
          />
          <Button
            className="absolute right-1 top-1 h-10 w-10 rounded-md bg-gray-200 p-0 hover:bg-gray-300"
            aria-label="Submit"
            onClick={handleGenerate}
          >
            <ArrowRight className="h-5 w-5 text-gray-600" />
          </Button>
        </div>

        <div className="mb-6 flex items-center justify-between text-sm">
          <span className="text-gray-500">or upload a photo</span>
        </div>

        <div className="mb-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-medium text-gray-800">Recent photos</h2>
            <Button variant="link" className="text-sm text-gray-500 hover:text-gray-700">
              View photos
            </Button>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {images.map(({ id, url }) => (
              <div key={id} className="aspect-square overflow-hidden rounded-md bg-gray-100 flex items-center justify-center">
                {url === "loading" ? (
                  <span className="text-sm text-gray-500 animate-pulse">Generating...</span>
                ) : (
                  <Image
                    src={url}
                    alt={`Recent photo ${id}`}
                    width={80}
                    height={80}
                    className="h-full w-full object-cover"
                  />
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
            <video
              src={url}
              controls
              className="w-full h-full object-cover"
            />
          </div>
        ))}
      </div>
    </div>
  )
}
