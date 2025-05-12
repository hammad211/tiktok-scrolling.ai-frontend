"use client"

import { useEffect, useState } from "react"
import { ChevronLeft, ChevronRight, Minus } from "lucide-react"

interface Image {
  id: string;
  url: string;
}

export default function ImageGallery() {
  const [currentPage, setCurrentPage] = useState(1)
  const [images, setImages] = useState<Image[]>([])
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
        body: JSON.stringify({
          email: user?.user?.email,
        }),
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

  const handleRemoveImage = (url: string) => {
    setImages((prev) => prev.filter((img) => img.url !== url))
  }

  const paginatedImages = images.slice((currentPage - 1) * imagesPerPage, currentPage * imagesPerPage)

  return (
    <div className="container mx-auto px-4 py-6">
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

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {paginatedImages.map(({url}, index) => (
          <div key={index} className="relative rounded-lg overflow-hidden bg-gray-100 aspect-[9/16]">
            <img
              src={url}
              alt={`Image ${index + 1}`}
              className="w-full h-full object-cover"
            />
            <button
              onClick={() => handleRemoveImage(url)}
              className="absolute top-2 left-2 w-6 h-6 rounded-full bg-white/80 flex items-center justify-center"
            >
              <Minus className="w-4 h-4 text-gray-700" />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
