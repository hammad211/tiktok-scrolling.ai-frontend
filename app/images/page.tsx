"use client"

import { useEffect, useState } from "react"
import { ChevronLeft, ChevronRight, Minus } from "lucide-react"
import { DeleteConfirmDialog } from "@/components/ui/delete-confirm-dialog";

interface Image {
  id: number;
  url: string;
  prompt: string;
  videos_count?: number;
}

export default function ImageGallery() {
  const [currentPage, setCurrentPage] = useState(1)
  const [images, setImages] = useState<Image[]>([])
  const [confirmDeleteImage, setConfirmDeleteImage] = useState<Image | null>(null)
  const [confirmationText, setConfirmationText] = useState("")

  const imagesPerPage = 12
  const totalPages = Math.ceil(images.length / imagesPerPage)

  const getImages = async () => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL
      const user = JSON.parse(localStorage.getItem("user") || "{}")
      const jwtToken = localStorage.getItem("jwtToken") || "{}"
      const res = await fetch(`${baseUrl}/get-all-images/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${jwtToken}`
        },
        body: JSON.stringify({ email: user?.user?.email }),
      })
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`)
      const response = await res.json()
      setImages(response.images || [])
    } catch (err) {
      console.error("Error fetching images", err)
    }
  }

  useEffect(() => {
    getImages()
  }, [])

  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1)
  }

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1)
  }

  const handleRemoveConfirmed = async () => {
    if (confirmationText.toLowerCase() === "delete" && confirmDeleteImage) {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
        const jwtToken = localStorage.getItem("jwtToken") || "{}";
        const response = await fetch(`${baseUrl}/gallery/delete/${confirmDeleteImage.id}/`, {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${jwtToken}`
          },
        });

        if (!response.ok) {
          throw new Error("Failed to delete image");
        }

        await getImages(); // Refresh images from backend
      } catch (err) {
        console.error("Error deleting image", err);
      } finally {
        setConfirmDeleteImage(null);
        setConfirmationText("");
      }
    }
  }

  const paginatedImages = images.slice((currentPage - 1) * imagesPerPage, currentPage * imagesPerPage)

  return (
    <div className="relative">
      {/* Main content wrapper with blur effect conditionally applied */}
      <div className="transition-all duration-300">
        <div className="container mx-auto px-4 py-6">
          {/* header and pagination */}
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-800">
              My Images <span className="text-gray-500">({images.length})</span>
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
  
          {/* Images grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {paginatedImages.map((image, index) => (
              <div key={index} className="relative rounded-lg overflow-hidden bg-gray-100 aspect-[9/16]">
                <img
                  src={image.url}
                  alt={`Image ${index + 1}`}
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={() => setConfirmDeleteImage(image)}
                  className="absolute top-2 left-2 w-6 h-6 rounded-full bg-white/80 flex items-center justify-center"
                >
                  <Minus className="w-4 h-4 text-gray-700" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
  
      {/* Modal */}
      <DeleteConfirmDialog
        open={!!confirmDeleteImage}
        onOpenChange={(open) => {
          if (!open) {
            setConfirmDeleteImage(null);
            setConfirmationText("");
          }
        }}
        onConfirm={handleRemoveConfirmed}
        onCancel={() => {
          setConfirmDeleteImage(null);
          setConfirmationText("");
        }}
        confirmationText={confirmationText}
        setConfirmationText={setConfirmationText}
        title="Delete Image"
        description='Are you sure you want to delete this image? Type "delete" to confirm.'
        confirmLabel="Delete Image"
        cancelLabel="Cancel"
      />
    </div>
  )
  
}
