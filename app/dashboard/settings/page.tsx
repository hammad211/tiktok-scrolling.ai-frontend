"use client"

import type React from "react"
import { useState, useEffect, useRef } from "react"
import { Upload, HelpCircle, ArrowUpRight, Loader2 } from "lucide-react"

type Section = "demos" | "uploaded-videos" | "connected-accounts" | "team-members"
interface Video {
  id: string
  url: string
}

interface UploadingVideo {
  id: string
  file: File
  progress: number
}

export default function ProductDemosPage() {
  const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL
  const [activeSection, setActiveSection] = useState<Section>("demos")
  const [dragActive, setDragActive] = useState(false)
  const [demos, setVideos] = useState<Video[]>([])
  const [uploadingVideos, setUploadingVideos] = useState<UploadingVideo[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const getData = async (endpoint: string, method: "images" | "demos") => {
    try {
      localStorage.removeItem("selectedImageId")
      const user = JSON.parse(localStorage.getItem("user") || "{}")
      const jwtToken = localStorage.getItem("jwtToken") || "{}"
      const res = await fetch(`${baseUrl}/${endpoint}/`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${jwtToken}` },
        body: JSON.stringify({ email: user?.user?.email }),
      })

      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`)
      const data = await res.json()

      if (method === "demos") {
        setVideos(data.demos || [])
      }
    } catch (err) {
      console.error(`Error fetching ${method}`, err)
    }
  }

  useEffect(() => {
    getData("get-all-demos-by-id", "demos")
  }, [])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      handleFileUpload(files[0])
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    const files = e.dataTransfer.files
    if (files && files.length > 0) {
      handleFileUpload(files[0])
    }
  }

  const handleFileUpload = async (file: File) => {
    // Check if file is a video and within size limit
    if (!file.type.startsWith("video/")) {
      alert("Please upload a video file")
      return
    }

    if (file.size > 100 * 1024 * 1024) {
      // 100MB
      alert("File size exceeds 100MB limit")
      return
    }

    // Create a temporary ID for the uploading video
    const tempId = `uploading-${Date.now()}`

    // Add to uploading videos
    setUploadingVideos((prev) => [...prev, { id: tempId, file, progress: 0 }])

    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}")
      const jwtToken = localStorage.getItem("jwtToken") || "{}"

      // Create FormData to send the file
      const formData = new FormData()
      formData.append("file", file)
      formData.append("email", user?.user?.email)

      // Upload the file
      const response = await fetch(`${baseUrl}/upload-demos/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${jwtToken}`,
        },
        body: formData,
      })

      if (!response.ok) {
        throw new Error(`Upload failed with status: ${response.status}`)
      }

      const result = await response.json()

      // Add the new video to the demos list
      if (result.demo) {
        setVideos((prev) => [result.demo, ...prev])
      }

      // Remove from uploading videos
      setUploadingVideos((prev) => prev.filter((video) => video.id !== tempId))

      // Refresh the demos list
      getData("get-all-demos-by-id", "demos") 
    } catch (error) {
      console.error("Error uploading video:", error)
      // Remove from uploading videos on error
      setUploadingVideos((prev) => prev.filter((video) => video.id !== tempId))
      alert("Failed to upload video. Please try again.")
    }
  }

  const handleUploadClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click()
    }
  }

  return (
    <div className="flex h-screen bg-[#f5f5f0] w-full">
      {/* Sidebar */}
      <div className="w-60 min-w-60 border-r border-gray-300 bg-[#f5f5f0] p-4">
        <h2 className="mb-4 font-medium text-gray-800">Products</h2>
        <nav className="space-y-2">
          <button
            onClick={() => setActiveSection("demos")}
            className={`pl-1 block w-full text-left py-2 rounded-[8px] ${
              activeSection === "demos"
                ? "font-medium text-gray-900 border border-gray-300 bg-white"
                : "text-gray-700 hover:text-gray-900 hover:bg-gray-200"
            }`}
          >
            Demos
          </button>
          <button
            onClick={() => setActiveSection("uploaded-videos")}
            className={`pl-1 block w-full text-left py-2 rounded-[8px] ${
              activeSection === "uploaded-videos"
                ? "font-medium text-gray-900 border border-gray-300 bg-white"
                : "text-gray-700 hover:text-gray-900 hover:bg-gray-200"
            }`}
          >
            Uploaded Videos
          </button>

          <button
            onClick={() => setActiveSection("connected-accounts")}
            className={`pl-1 block w-full text-left py-2 rounded-[8px] ${
              activeSection === "connected-accounts"
                ? "font-medium text-gray-900 border border-gray-300 bg-white"
                : "text-gray-700 hover:text-gray-900 hover:bg-gray-200"
            }`}
          >
            Connected Accounts
          </button>

          <button
            onClick={() => setActiveSection("team-members")}
            className={`pl-1 block w-full text-left py-2 rounded-[8px] ${
              activeSection === "team-members"
                ? "font-medium text-gray-900 border border-gray-300 bg-white"
                : "text-gray-700 hover:text-gray-900 hover:bg-gray-200"
            }`}
          >
            Team Members
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6 w-full max-w-full overflow-auto">
        {activeSection === "demos" && (
          <>
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center">
                <h1 className="text-2xl font-bold text-gray-900">Product Demos</h1>
                <HelpCircle className="ml-2 h-5 w-5 text-gray-400" />
              </div>

              <a href="#" className="flex items-center text-blue-500 hover:text-blue-600">
                How to create a demo
                <ArrowUpRight className="ml-1 h-4 w-4" />
              </a>
            </div>

            {/* Upload Area */}
            <div
              className={`relative mb-4 rounded-lg border-2 border-dashed p-12 text-center cursor-pointer ${
                dragActive ? "border-blue-500 bg-blue-50" : "border-gray-300"
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={handleUploadClick}
            >
              <div className="flex flex-col items-center">
                <Upload className="mb-3 h-6 w-6 text-gray-500" />
                <p className="mb-1 text-gray-700 font-medium">Drag and drop (or click to upload)</p>
                <p className="text-sm text-gray-500">Upload your product demo video (MP4, MOV up to 100MB)</p>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept=".mp4,.mov,video/*"
                onChange={handleFileChange}
              />
            </div>

            <p className="mb-6 text-sm text-gray-500">
              Please turn off "HDR Video" when you record videos from your phone.
            </p>

            {/* Video Gallery */}
            <div className="mb-4 flex items-center justify-between mt-5">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                My Demo Videos<span className="text-gray-500 ml-2">({demos.length + uploadingVideos.length})</span>
              </h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {/* Uploading Videos */}
              {uploadingVideos.map((video) => (
                <div
                  key={video.id}
                  className="relative rounded-lg overflow-hidden bg-gray-100 aspect-[9/16] border border-gray-200"
                >
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-50">
                    <Loader2 className="h-8 w-8 text-blue-500 animate-spin mb-2" />
                    <p className="text-sm text-gray-600">Uploading...</p>
                  </div>
                </div>
              ))}

              {/* Existing Videos */}
              {demos.map(({ id, url }) => (
                <div key={id} className="relative rounded-lg overflow-hidden bg-gray-100 aspect-[9/16]">
                  <video src={url} controls className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </>
        )}

        {activeSection === "uploaded-videos" && (
          <div className="flex items-center justify-center h-full">
            <h1 className="text-2xl font-bold text-gray-400">Uploaded Videos</h1>
          </div>
        )}

        {activeSection === "connected-accounts" && (
          <div className="flex items-center justify-center h-full">
            <h1 className="text-2xl font-bold text-gray-400">Connected Accounts</h1>
          </div>
        )}

        {activeSection === "team-members" && (
          <div className="flex items-center justify-center h-full">
            <h1 className="text-2xl font-bold text-gray-400">Team Members</h1>
          </div>
        )}
      </div>
    </div>
  )
}
