"use client"

import { useState, useEffect, useRef } from "react"
import { ArrowLeft, Trash2, ChevronUp, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { cn, showNotification } from "@/lib/utils"
import { useRouter } from "next/navigation"

// Updated Image interface to include prompt
interface Image {
  id: string
  url: string
  prompt: string
  videos_count?: number
}

// Video interface
interface Video {
  id: number
  url: string
}

export default function ImageToVideoPage() {
  const [videoPrompt, setVideoPrompt] = useState("")
  const [negativePrompt, setNegativePrompt] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL
  const [isLoadingImages, setIsLoadingImages] = useState(false)
  const [generationId, setGenerationId] = useState<string | null>(null)
  const [generatingImageId, setGeneratingImageId] = useState<string | null>(null)
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([])
  const [selectedImageIdFromStorage, setSelectedImageIdFromStorage] = useState<string | null>(null)

  // Pagination state
  const [currentPage, setCurrentPage] = useState(0)
  const imagesPerPage = 7

  // Image state
  const [allImages, setAllImages] = useState<Image[]>([])
  const [displayedImages, setDisplayedImages] = useState<Image[]>([])
  const [selectedImage, setSelectedImage] = useState<Image | null>(null)
  const [videos, setVideos] = useState<Video[]>([])
  const [newVideoAdded, setNewVideoAdded] = useState(false)

  // Get user from localStorage (with safety check for SSR)
  const getUserFromStorage = () => {
    if (typeof window !== "undefined") {
      return JSON.parse(localStorage.getItem("user") || "{}")
    }
    return {}
  }

  const user = getUserFromStorage()
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedImageId = localStorage.getItem("selectedImageId")
      if (storedImageId) {
        console.log("Found selectedImageId in localStorage:", storedImageId)
        setSelectedImageIdFromStorage(storedImageId)
      }
    }
  }, [])

  // When allImages are loaded, find and select the image from localStorage
  useEffect(() => {
    if (selectedImageIdFromStorage && allImages.length > 0) {
      console.log("Looking for image with ID:", selectedImageIdFromStorage)

      const imageToSelect = allImages.find((img) => String(img.id) === selectedImageIdFromStorage)
      if (imageToSelect) {
        console.log("Found image to select:", imageToSelect)
        // Set the selected image
        setSelectedImage(imageToSelect)

        // Fetch videos for this image
        fetchVideosByImage(imageToSelect.id)

        // Find which page this image is on and set the current page
        const imageIndex = allImages.findIndex((img) => img.id === selectedImageIdFromStorage)
        if (imageIndex !== -1) {
          const pageNumber = Math.floor(imageIndex / imagesPerPage)
          setCurrentPage(pageNumber)
        }

        // Clear the localStorage and state after using it
        localStorage.removeItem("selectedImageId")
        setSelectedImageIdFromStorage(null)
      } else {
        console.log("Image with ID not found in allImages:", selectedImageIdFromStorage)
      }
    }
  }, [allImages, selectedImageIdFromStorage])
  // Update displayed images when all images or current page changes
  useEffect(() => {
    updateDisplayedImages()
  }, [allImages, currentPage])

  // Initial fetch of images
  useEffect(() => {
    fetchImages()

    // Cleanup polling on component unmount
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current)
      }
    }
  }, [])

  // Play the first video when a new one is added
  useEffect(() => {
    if (newVideoAdded && videoRefs.current[0] && !isGenerating) {
      const videoElement = videoRefs.current[0]
      if (videoElement) {
        videoElement.muted = true
        videoElement.play().catch((err) => console.error("Error playing video:", err))
      }
      setNewVideoAdded(false)
    }
  }, [newVideoAdded, isGenerating, videos])

  // Function to update which images are displayed based on pagination
  const updateDisplayedImages = () => {
    const startIndex = currentPage * imagesPerPage
    const endIndex = startIndex + imagesPerPage
    const imagesToShow = allImages.slice(startIndex, endIndex)
    setDisplayedImages(imagesToShow)

    if (currentPage === 0 && imagesToShow.length > 0 && !selectedImage && !selectedImageIdFromStorage) {
      const firstImage = imagesToShow[0]
      setSelectedImage(firstImage)
      fetchVideosByImage(firstImage.id)
    }
  }

  const fetchImages = async () => {
    setIsLoadingImages(true)
    try {
      const jwtToken = localStorage.getItem("jwtToken") || "{}"
      const res = await fetch(`${baseUrl}/get-all-images/`, {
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
        throw new Error("Failed to fetch images")
      }

      const response = await res.json()

      // Store all images
      setAllImages(response.images || [])

      // First page will be set by the useEffect
    } catch (error) {
      console.error("Error fetching images:", error)
    } finally {
      setIsLoadingImages(false)
    }
  }

  const fetchVideosByImage = async (imageId: string) => {
    try {
      const jwtToken = localStorage.getItem("jwtToken") || "{}"
      const response = await fetch(`${baseUrl}/get-videos-by-image/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          email: user?.user?.email,
          selected_image_id: imageId,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to fetch videos")
      }

      const data = await response.json()
      setVideos(data.videos || [])

      // Reset video refs array when videos change
      videoRefs.current = videoRefs.current.slice(0, data.videos?.length || 0)
    } catch (error) {
      console.error("Error fetching videos:", error)
      setVideos([])
    }
  }

  // Start polling for video status
  const startPolling = (id: string, imageId: string) => {
    // Clear any existing interval
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current)
    }

    // Set the generation ID and generating image ID
    setGenerationId(id)
    setGeneratingImageId(imageId)

    // Start a new polling interval
    pollingIntervalRef.current = setInterval(() => {
      checkVideoStatus(id)
    }, 5000) // Check every 5 seconds
  }

  // Stop polling
  const stopPolling = () => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current)
      pollingIntervalRef.current = null
    }
    setGenerationId(null)
    setGeneratingImageId(null)
  }

  // Check video generation status
  const checkVideoStatus = async (id: string) => {
    try {
      const jwtToken = localStorage.getItem("jwtToken") || "{}"
      const response = await fetch(`${baseUrl}/get-video-from-id/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          id: id,
          email: user?.user?.email,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to check video status")
      }

      const data = await response.json()
      console.log("Status check response:", data)

      // If generation is complete
      if (data.status === "SUCCEEDED") {
        // Stop polling
        stopPolling()

        // Update videos with the new video
        if (data.output && data.output.length > 0) {
          // Create a new video object
          const newVideo = {
            id: Date.now(), // Use timestamp as temporary ID
            url: data.output[0],
          }

          // Add the new video to the beginning of the videos array
          setVideos((prevVideos) => [newVideo, ...prevVideos])
          setNewVideoAdded(true)

          // Fetch videos again to ensure UI is updated with backend data
          if (selectedImage) {
            setTimeout(() => {
              fetchVideosByImage(selectedImage.id)
            }, 1)
          }
        }

        // Stop generating state
        setIsGenerating(false)
      }
      // If status is not "SUCCEEDED", continue polling
    } catch (error) {
      console.error("Error checking video status:", error)
      // Don't stop polling on error, just log it
    }
  }

  // Navigation functions
  const handlePrevPage = () => {
    if (currentPage > 0) {
      setCurrentPage((prev) => prev - 1)
    }
  }

  const handleNextPage = () => {
    const maxPage = Math.ceil(allImages.length / imagesPerPage) - 1
    if (currentPage < maxPage) {
      setCurrentPage((prev) => prev + 1)
    }
  }
  const handleImageSelect = (image: Image) => {
    setSelectedImage(image)
    fetchVideosByImage(image.id)
  }
  const handleDelete = async () => {
    if (!selectedImage) return

    try {
      // Get the index of the current image in the displayed images
      const currentIndex = displayedImages.findIndex((img) => img.id === selectedImage.id)

      // Store the ID to be deleted
      const idToDelete = selectedImage.id

      // Make the delete request
      const jwtToken = localStorage.getItem("jwtToken") || "{}"
      const response = await fetch(`${baseUrl}/gallery/delete/${idToDelete}/`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${jwtToken}`
        },
      })

      if (!response.ok) {
        throw new Error("Failed to delete image")
      }

      // Update allImages by removing the deleted image
      const updatedImages = allImages.filter((img) => img.id !== idToDelete)
      setAllImages(updatedImages)

      // Update displayedImages
      const updatedDisplayed = displayedImages.filter((img) => img.id !== idToDelete)
      setDisplayedImages(updatedDisplayed)

      // Select a new image if available
      if (updatedDisplayed.length > 0) {
        // Try to select the image at the same position or the previous one
        const newIndex = Math.min(currentIndex, updatedDisplayed.length - 1)
        const newSelectedImage = updatedDisplayed[newIndex]
        setSelectedImage(newSelectedImage)
        fetchVideosByImage(newSelectedImage.id)
      } else if (updatedImages.length > 0) {
        // If no images on current page but there are other pages
        // Go to the previous page if we're not on the first page
        if (currentPage > 0) {
          setCurrentPage(currentPage - 1)
        }
      } else {
        // No images left
        setSelectedImage(null)
        setVideos([])
      }
    } catch (error) {
      console.error("Error deleting image:", error)
    }
  }
  const handleGenerate = async () => {
    if (!selectedImage) return

    setIsGenerating(true)
    try {
      console.log("Sending request to generate video with:", videoPrompt)
      const jwtToken = localStorage.getItem("jwtToken") || "{}";
      const response = await fetch(`${baseUrl}/generate-video-from-image/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${jwtToken}`
        },
        body: JSON.stringify({
          prompt: videoPrompt,
          negative_prompt: negativePrompt,
          imageUrl: selectedImage.url,
          selected_image_id: selectedImage.id,
          email: user?.user?.email,
        }),
      })

      const data = await response.json()
      console.log("API Response:", data)

      if (response.status === 429) {
        // Show rate limit notification
        showNotification('Rate limit exceeded', 'Video generation limit reached. Please try again later.', 'warning');
        setIsGenerating(false)
        return
      }

      if (!response.ok) {
        // Display the error message from the API response
        showNotification('Error', data.error || 'Failed to generate video', 'error')
        setIsGenerating(false)
        return
      }

      // Start polling with the received ID
      if (data.id) {
        startPolling(data.id, selectedImage.id)
      } else {
        console.error("No ID received from video generation API")
        setIsGenerating(false)
      }
    } catch (error) {
      console.error("Error generating video:", error)
      showNotification('Error', 'Network error occurred', 'error')
      setIsGenerating(false)
    }
    // Don't set isGenerating to false here - it will be set to false when polling completes
  }

  const router = useRouter()

  const handleBack = () => {
    router.push("/avatars")
  }
  const handleCreateImage = () => console.log("Create image clicked")

  // Check if we can navigate to previous/next pages
  const canGoToPrevPage = currentPage > 0
  const canGoToNextPage = currentPage < Math.ceil(allImages.length / imagesPerPage) - 1

  // Check if we should show the loader for the current selected image
  const shouldShowLoader = isGenerating && selectedImage && selectedImage.id === generatingImageId

  return (
    <div className="min-h-screen w-full bg-gray-50 flex items-center justify-center p-4">
      <div className="flex flex-col md:flex-row h-full w-full max-w-screen-2xl mx-auto bg-grey">
        {/* Left panel */}
        <div className="w-full md:w-1/2 p-6 flex flex-col">
          <div className="flex items-center mb-6">
            <Button variant="ghost" size="icon" onClick={handleBack} className="mr-2">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-medium">Image to video</h1>
          </div>

          <div className="space-y-6">
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-medium text-gray-700">Video Prompt</label>
                <Button variant="ghost" size="sm" className="text-blue-500 text-xs h-6">
                  Use default
                </Button>
              </div>
              <Textarea
                placeholder="e.g. Girl moving the camera around, realistic motion, subtle handheld camera movement"
                value={videoPrompt}
                onChange={(e) => setVideoPrompt(e.target.value)}
                className="resize-none h-24"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Negative Prompt</label>
              <Textarea
                placeholder="e.g. Disfigurement, talking"
                value={negativePrompt}
                onChange={(e) => setNegativePrompt(e.target.value)}
                className="resize-none h-24"
              />
            </div>

            <Button
              onClick={handleGenerate}
              disabled={isGenerating || !selectedImage}
              className="w-full bg-[#f8a088] hover:bg-[#f69377] text-white font-medium py-3"
            >
              {isGenerating ? "Generating..." : "Generate Video"}
            </Button>
{/* 
            <Button
              variant="outline"
              onClick={handleCreateImage}
              className="w-full border-gray-300 text-gray-700 font-medium py-3"
            >
              Create image with same character
            </Button> */}

            <div className="mt-8">
              <h2 className="text-sm font-medium text-gray-700 mb-4">Videos</h2>
              <div className="grid grid-cols-4 gap-2">
                {/* First slot - shows loader only when the selected image is the one being processed */}
                <div className="aspect-square bg-gray-50 border border-gray-200 rounded overflow-hidden">
                  {shouldShowLoader ? (
                    <div className="w-full h-full flex items-center justify-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-400"></div>
                    </div>
                  ) : videos.length > 0 && videos[0] ? (
                    videos[0].url ? (
                      <video
                        ref={(el) => { videoRefs.current[0] = el }}
                        src={videos[0].url}
                        className="w-full h-full object-cover"
                        controls
                        muted
                        loop
                        playsInline
                      />
                    ) : (
                      <img
                        src={videos[0].url || "/placeholder.svg"}
                        alt="Video thumbnail"
                        className="w-full h-full object-cover"
                      />
                    )
                  ) : null}
                </div>

                {/* Second slot - shows first video when generating for this image, otherwise second video */}
                <div className="aspect-square bg-gray-50 border border-gray-200 rounded overflow-hidden">
                  {shouldShowLoader && videos.length > 0 ? (
                    videos[0].url ? (
                      <video
                        ref={(el) => { videoRefs.current[1] = el }}
                        src={videos[0].url}
                        className="w-full h-full object-cover"
                        controls
                        muted
                        loop
                        playsInline
                      />
                    ) : (
                      <img
                        src={videos[0].url || "/placeholder.svg"}
                        alt="Video thumbnail"
                        className="w-full h-full object-cover"
                      />
                    )
                  ) : videos.length > 1 ? (
                    videos[1].url ? (
                      <video
                        ref={(el) => { videoRefs.current[1] = el }}
                        src={videos[1].url}
                        className="w-full h-full object-cover"
                        controls
                        muted
                        loop
                        playsInline
                      />
                    ) : (
                      <img
                        src={videos[1].url || "/placeholder.svg"}
                        alt="Video thumbnail"
                        className="w-full h-full object-cover"
                      />
                    )
                  ) : null}
                </div>

                {/* Third slot - shows second video when generating for this image, otherwise third video */}
                <div className="aspect-square bg-gray-50 border border-gray-200 rounded overflow-hidden">
                  {shouldShowLoader && videos.length > 1 ? (
                    videos[1].url ? (
                      <video
                        ref={(el) => { videoRefs.current[2] = el }}
                        src={videos[1].url}
                        className="w-full h-full object-cover"
                        controls
                        muted
                        loop
                        playsInline
                      />
                    ) : (
                      <img
                        src={videos[1].url || "/placeholder.svg"}
                        alt="Video thumbnail"
                        className="w-full h-full object-cover"
                      />
                    )
                  ) : videos.length > 2 ? (
                    videos[2].url ? (
                      <video
                        ref={(el) => { videoRefs.current[2] = el }}
                        src={videos[2].url}
                        className="w-full h-full object-cover"
                        controls
                        muted
                        loop
                        playsInline
                      />
                    ) : (
                      <img
                        src={videos[2].url || "/placeholder.svg"}
                        alt="Video thumbnail"
                        className="w-full h-full object-cover"
                      />
                    )
                  ) : null}
                </div>

                {/* Fourth slot - shows third video when generating for this image, otherwise fourth video */}
                <div className="aspect-square bg-gray-50 border border-gray-200 rounded overflow-hidden">
                  {shouldShowLoader && videos.length > 2 ? (
                    videos[2].url ? (
                      <video
                        ref={(el) => { videoRefs.current[3] = el }}
                        src={videos[2].url}
                        className="w-full h-full object-cover"
                        controls
                        muted
                        loop
                        playsInline
                      />
                    ) : (
                      <img
                        src={videos[2].url || "/placeholder.svg"}
                        alt="Video thumbnail"
                        className="w-full h-full object-cover"
                      />
                    )
                  ) : videos.length > 3 ? (
                    videos[3].url ? (
                      <video
                        ref={(el) => { videoRefs.current[3] = el }}
                        src={videos[3].url}
                        className="w-full h-full object-cover"
                        controls
                        muted
                        loop
                        playsInline
                      />
                    ) : (
                      <img
                        src={videos[3].url || "/placeholder.svg"}
                        alt="Video thumbnail"
                        className="w-full h-full object-cover"
                      />
                    )
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right panel - Preview and thumbnails */}
        <div className="w-full md:w-1/2 flex">
          {/* Main preview image */}
          <div className="w-[700px] h-[1000px] relative overflow-hidden bg-gray-100 flex items-center justify-center rounded-xl">
            {selectedImage ? (
              <img src={selectedImage.url || "/placeholder.svg"} alt="Preview" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">No image selected</div>
            )}

            {/* Overlay prompt */}
            <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white p-2">
              <div className="text-xs text-gray-300">Image Prompt</div>
              <p className="text-sm">{selectedImage?.prompt || "No prompt available"}</p>
            </div>
            <button
              className="absolute top-2 right-2 bg-gray-700 hover:bg-gray-600 rounded-full w-10 h-10 flex items-center justify-center"
              onClick={handleDelete}
            >
              <Trash2 className="text-white w-5 h-5" />
            </button>
          </div>

          {/* Thumbnails sidebar - styled exactly like the reference */}
          <div className="w-80 flex flex-col items-center py-2 px-1 overflow-y-auto max-h-screen bg-gray-50">
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full bg-white/80 hover:bg-white mb-2"
              onClick={handlePrevPage}
              disabled={!canGoToPrevPage || isLoadingImages}
            >
              <ChevronUp className="h-4 w-4" />
            </Button>

            <div className="flex flex-col space-y-3 overflow-y-auto">
              {isLoadingImages ? (
                // Loading state
                <div className="flex items-center justify-center h-24 w-24">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-400"></div>
                </div>
              ) : displayedImages.length > 0 ? (
                // Images from API - only showing the current page (max 7 images)
                displayedImages.map((image, idx) => (
                  <div
                    key={image.id}
                    className={cn(
                      "relative w-24 h-24 cursor-pointer rounded-xl overflow-hidden",
                      selectedImage?.id === image.id ? "ring-2 ring-blue-500" : "ring-1 ring-gray-200",
                      // Add a subtle indicator if this image has a video being generated
                      image.id === generatingImageId && selectedImage?.id !== image.id ? "ring-2 ring-amber-400" : "",
                    )}
                    onClick={() => {
                      setSelectedImage(image)
                      fetchVideosByImage(image.id)
                    }}
                  >
                    <img
                      src={image.url || "/placeholder.svg"}
                      alt={`Gallery image ${idx}`}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-1 right-1 w-4 h-4 bg-gray-800 rounded-full flex items-center justify-center">
                      <span className="text-white text-[8px]">{image.videos_count || 0}</span>
                    </div>
                    {/* Show a small indicator if this image has a video being generated */}
                    {image.id === generatingImageId && (
                      <div className="absolute bottom-1 right-1 w-3 h-3 bg-amber-400 rounded-full animate-pulse"></div>
                    )}
                  </div>
                ))
              ) : (
                // No images state
                <div className="text-center text-gray-500 text-sm">No images found</div>
              )}
            </div>

            <Button
              variant="ghost"
              size="icon"
              className="rounded-full bg-white/80 hover:bg-white mt-2"
              onClick={handleNextPage}
              disabled={!canGoToNextPage || isLoadingImages}
            >
              <ChevronDown className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
