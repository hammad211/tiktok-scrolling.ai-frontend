"use client"

import { useEffect, useState } from "react"
import { ChevronLeft, ChevronRight, Minus } from "lucide-react"
import { DeleteConfirmDialog } from "@/components/ui/delete-confirm-dialog";

interface Video {
  id: number;
  url: string;
}

export default function VideoGallery() {
  const [currentPage, setCurrentPage] = useState(1)
  const [videos, setVideos] = useState<Video[]>([])
  const [confirmDeleteVideo, setConfirmDeleteVideo] = useState<Video | null>(null)
  const [confirmationText, setConfirmationText] = useState("")
  const videosPerPage = 12
  const totalPages = Math.ceil(videos.length / videosPerPage)

  const getVideos = async () => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL
      const user = JSON.parse(localStorage.getItem("user") || "{}")
      const jwtToken = localStorage.getItem("jwtToken") || "{}"
      const res = await fetch(`${baseUrl}/get-all-videos/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${jwtToken}`
        },
        body: JSON.stringify({
          email: user?.user?.email,
        }),
      })
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`)
      const response = await res.json()
      setVideos(response.videos || [])
    } catch (err) {
      console.error("Error fetching videos", err)
    }
  }

  useEffect(() => {
    getVideos()
  }, [])

  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1)
  }

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1)
  }

  const handleRemoveConfirmed = async () => {
    if (confirmationText.toLowerCase() === "delete" && confirmDeleteVideo) {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
        const jwtToken = localStorage.getItem("jwtToken") || "{}";
        const response = await fetch(`${baseUrl}/delete_video/${confirmDeleteVideo.id}/`, {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${jwtToken}`
          },
        });

        if (!response.ok) {
          throw new Error("Failed to delete video");
        }

        await getVideos(); // Refresh videos from backend
      } catch (err) {
        console.error("Error deleting video", err);
      } finally {
        setConfirmDeleteVideo(null);
        setConfirmationText("");
      }
    }
  }

  const paginatedVideos = videos.slice((currentPage - 1) * videosPerPage, currentPage * videosPerPage)

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">
          My Videos <span className="text-gray-500">({videos.length})</span>
        </h1>
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevPage}
            className="p-1 rounded-md hover:bg-gray-100"
            disabled={currentPage === 1}
          >
            <ChevronLeft className={`w-5 h-5 ${currentPage === 1 ? "text-gray-300" : "text-gray-600"}`} />
          </button>
          <span className="text-sm text-gray-600">
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={handleNextPage}
            className="p-1 rounded-md hover:bg-gray-100"
            disabled={currentPage === totalPages}
          >
            <ChevronRight className={`w-5 h-5 ${currentPage === totalPages ? "text-gray-300" : "text-gray-600"}`} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {paginatedVideos.map((video) => (
          <div key={video.id} className="relative rounded-lg overflow-hidden bg-gray-100 aspect-[9/16]">
            <video
              src={video.url}
              controls
              className="w-full h-full object-cover"
            />

            <button
              onClick={() => setConfirmDeleteVideo(video)}
              className="absolute top-2 left-2 w-6 h-6 rounded-full bg-white/80 flex items-center justify-center"
            >
              <Minus className="w-4 h-4 text-gray-700" />
            </button>
          </div>
        ))}
      </div>

      <DeleteConfirmDialog
        open={!!confirmDeleteVideo}
        onOpenChange={(open) => {
          if (!open) {
            setConfirmDeleteVideo(null);
            setConfirmationText("");
          }
        }}
        onConfirm={handleRemoveConfirmed}
        onCancel={() => {
          setConfirmDeleteVideo(null);
          setConfirmationText("");
        }}
        confirmationText={confirmationText}
        setConfirmationText={setConfirmationText}
        title="Delete Video"
        description='Are you sure you want to delete this video? Type "delete" to confirm.'
        confirmLabel="Delete Video"
        cancelLabel="Cancel"
      />
    </div>
  )
}
