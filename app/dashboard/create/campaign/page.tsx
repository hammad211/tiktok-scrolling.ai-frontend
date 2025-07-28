"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Video, ImageIcon, Plus, Check, Loader2, ChevronLeft, ChevronRight, X } from "lucide-react"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

interface Product {
  id: string
  name: string
  description: string
}

interface VideoItem {
  id: string
  url: string
  thumbnail?: string
  title?: string
  status?: string
}

export default function CreateCampaignPage() {
  const router = useRouter()
  const jwtToken = localStorage.getItem("jwtToken")
  const user = localStorage.getItem("user")
  const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL
  const [step, setStep] = useState<"format" | "products" | "videos" | "uploadedVideos" | "demos">("format")
  const [selectedFormat, setSelectedFormat] = useState<"UGC" | "Slideshow">("UGC")
  const [isLoading, setIsLoading] = useState(false)
  const [products, setProducts] = useState<Product[]>([])
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null)
  const [selectedProductName, setSelectedProductName] = useState<string | null>(null)
  const [selectedProductDescription, setSelectedProductDescription] = useState<string | null>(null)

  const [error, setError] = useState<string | null>(null)
  const [isAddProductDialogOpen, setIsAddProductDialogOpen] = useState(false)
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [demoVideos, setDemoVideos] = useState<VideoItem[]>([])
  const [uploadedVideos, setUploadedVideos] = useState<VideoItem[]>([])
  const [generatingVideos, setGeneratingVideos] = useState<VideoItem[]>([])
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null)
  const [selectedUploadedVideo, setSelectedUploadedVideo] = useState<string | null>(null)
  const [selectedDemo, setSelectedDemo] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const videosPerPage = 12

  // Fetch products when moving to the products step
  useEffect(() => {
    if (step === "products" && products.length === 0) {
      fetchProducts()
    }
  }, [step])

  const fetchProducts = async () => {
    const tokenuser = JSON.parse(user || "{}")
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch(`${baseUrl}/products/user/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          email: tokenuser?.user?.email,
        }),
      })
      if (!response.ok) {
        throw new Error("Failed to fetch products")
      }

      const data = await response.json()
      setProducts(data.products)

      // Auto-select the first product if available
      if (data.products.length > 0) {
        setSelectedProduct(data.products[0].id),
        setSelectedProductName(data.products[0].name),
        setSelectedProductDescription(data.products[0].description)

      }
    } catch (err) {
      console.error(err)
      setError("Error loading products. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const fetchVideos = async () => {
    setIsLoading(true)
    setError(null)

    try {
      localStorage.removeItem("selectedImageId")
      const tokenuser = JSON.parse(user || "{}")
      const res = await fetch(`${baseUrl}/get-all-videos/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          email: tokenuser?.user?.email,
        }),
      })

      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`)
      const data = await res.json()

      setDemoVideos(data.videos || [])
      // Clear the generatingVideos array since they should now be in demovideos
      setGeneratingVideos((prev) => prev.filter((video) => video.status === "generating" || video.status === "pending"))
    } catch (err) {
      console.error("Error fetching videos", err)
      setError("Error loading videos. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const fetchUploadedVideos = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const tokenuser = JSON.parse(user || "{}")
      const res = await fetch(`${baseUrl}/get-all-uploaded-videos-by-id/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          email: tokenuser?.user?.email,
          latest: true,
        }),
      })

      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`)
      const data = await res.json()

      setUploadedVideos(data.uploaded_videos || [])
    } catch (err) {
      console.error("Error fetching uploaded videos", err)
      setError("Error loading uploaded videos. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const fetchDemos = async () => {
    setIsLoading(true)
    setError(null)

    try {
      localStorage.removeItem("selectedImageId")
      const tokenuser = JSON.parse(user || "{}")
      const jwtToken = localStorage.getItem("jwtToken") || "{}"
      const res = await fetch(`${baseUrl}/get-all-demos-by-id/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          email: tokenuser?.user?.email,
        }),
      })

      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`)
      const data = await res.json()

      setDemoVideos(data.demos || [])
      // Clear the generatingVideos array since they should now be in demovideos
      setGeneratingVideos((prev) => prev.filter((video) => video.status === "generating" || video.status === "pending"))
    } catch (err) {
      console.error(`Error fetching demos`, err)
      setError("Error loading demos. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleBack = () => {
    if (step === "demos") {
      setStep("uploadedVideos")
    } else if (step === "uploadedVideos") {
      setStep("videos")
    } else if (step === "videos") {
      setStep("products")
    } else if (step === "products") {
      setStep("format")
    } else {
      router.back()
    }
  }

  const handleContinue = async () => {
    if (step === "format") {
      setStep("products")
    } else if (step === "products") {
      setStep("videos")
      fetchVideos()
    } else if (step === "videos") {
      setStep("uploadedVideos")
      fetchUploadedVideos()
    } else if (step === "uploadedVideos") {
      setStep("demos")
      fetchDemos()
    } else {
      // Create campaign
      await createCampaign()
    }
  }

  const handleAddProduct = async () => {
    if (!name.trim()) return
    const tokenuser = JSON.parse(user || "{}")
    setIsLoading(true)
    try {
      const response = await fetch(`${baseUrl}/products/create/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          email: tokenuser?.user?.email,
          name: name,
          description: description,
        }),
      })
      if (response.ok) {
        // Refresh the products list
        fetchProducts()
        setName("")
        setDescription("")
        setIsAddProductDialogOpen(false)
      } else {
        const data = await response.json()
        alert(data.error || "Failed to create product")
        console.error("Failed to create product:", data.error)
      }
    } catch (err) {
      console.error(err)
      setError("Error creating product. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const selectVideo = (videoId: string) => {
    setSelectedVideo(videoId === selectedVideo ? null : videoId)
  }
  const selectUploadedVideo = (videoId: string) => {
    setSelectedUploadedVideo(videoId === selectedUploadedVideo ? null : videoId)
  }
  const selectDemo = (videoId: string) => {
    setSelectedDemo(videoId === selectedDemo ? null : videoId)
  }

  const handleNextPage = () => {
    const totalPages = Math.ceil(demoVideos.length / videosPerPage)
    if (currentPage < totalPages) {
      setCurrentPage((prev) => prev + 1)
    }
  }

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage((prev) => prev - 1)
    }
  }

  const createCampaign = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const tokenuser = JSON.parse(user || "{}")
      
      // Get the user's selected TikTok account
      const selectedAccountId = tokenuser?.user?.selected_tiktok_account || null
      
      const response = await fetch(`${baseUrl}/create-campaign/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          email: tokenuser?.user?.email,
          productId: selectedProduct,
          ...(selectedDemo !== "none" && { demoId: selectedDemo }),
          ...(selectedVideo !== "none" && { videoId: selectedVideo }),
          ...(selectedUploadedVideo !== "none" && { uploadedVideoId: selectedUploadedVideo }),
          name: selectedProductName,
          description: selectedProductDescription,
          selected_tiktok_account_id: selectedAccountId // Include the selected TikTok account
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to create campaign")
      }

      // Redirect to campaigns page after successful creation
      router.push("/dashboard/campaigns")
    } catch (err) {
      console.error("Error creating campaign:", err)
      setError("Failed to create campaign. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  // Format selection step
  const renderFormatStep = () => (
    <>
      <h1 className="text-3xl font-bold text-center mb-2">Start a new campaign</h1>
      <p className="text-muted-foreground text-center mb-8">Which video format would you like to use?</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full max-w-xl mb-12">
        <Card
          className={`p-8 flex flex-col items-center justify-center cursor-pointer transition-all hover:border-gray-400 ${
            selectedFormat === "UGC" ? "border-2 border-gray-800 bg-white" : "bg-white"
          }`}
          onClick={() => setSelectedFormat("UGC")}
        >
          <Video className="h-12 w-12 mb-4 text-gray-700" />
          <span className="font-medium">UGC</span>
        </Card>

        <Card
          className={`p-8 flex flex-col items-center justify-center cursor-pointer transition-all ${
            selectedFormat === "Slideshow" ? "border-2 border-gray-800 bg-white" : "bg-muted/50"
          }`}
          onClick={() => setSelectedFormat("Slideshow")}
        >
          <ImageIcon className="h-12 w-12 mb-4 text-gray-400" />
          <span className="font-medium text-muted-foreground">Slideshow (Coming Soon)</span>
        </Card>
      </div>
    </>
  )

  // Product selection step
  const renderProductsStep = () => (
    <>
      <h1 className="text-3xl font-bold text-center mb-2">What are you promoting?</h1>
      <p className="text-muted-foreground text-center mb-8">This information is used as context for generating hooks</p>

      {error && <div className="bg-destructive/15 text-destructive p-4 rounded-md mb-6 w-full max-w-xl">{error}</div>}

      <div className="w-full max-w-xl mb-12">
        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2">Loading products...</span>
          </div>
        ) : (
          <div className="space-y-3 w-full">
            {products.map((product) => (
              <div
                key={product.id}
                className={`flex items-center space-x-2 rounded-md border p-4 ${
                  selectedProduct === product.id ? "bg-white" : "bg-background"
                } hover:bg-accent/50 cursor-pointer`}
                onClick={() => {setSelectedProduct(product.id), setSelectedProductName(product.name), setSelectedProductDescription(product.description)}}
              >
                <div className="flex items-center justify-center h-5 w-5">
                  {selectedProduct === product.id ? (
                    <div className="h-4 w-4 rounded-full bg-black flex items-center justify-center">
                      <Check className="h-3 w-3 text-white" />
                    </div>
                  ) : (
                    <div className="h-4 w-4 rounded-full border border-gray-300"></div>
                  )}
                </div>
                <div className="flex-1 ml-2">
                  <span className="font-medium">{product.name}</span>
                  <p className="text-sm text-muted-foreground truncate">{product.description}</p>
                </div>
              </div>
            ))}

            <div
              className="flex items-center space-x-2 rounded-md border border-dashed p-4 bg-muted/50 hover:bg-accent/50 cursor-pointer"
              onClick={() => setIsAddProductDialogOpen(true)}
            >
              <div className="flex items-center justify-center h-5 w-5">
                <Plus className="h-4 w-4" />
              </div>
              <div className="flex-1 ml-2">
                <span className="text-sm font-medium">Add new product</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )

  // Video selection step
  const renderVideosStep = () => {
    const totalPages = Math.ceil(demoVideos.length / videosPerPage)
    const startIndex = (currentPage - 1) * videosPerPage
    const endIndex = startIndex + videosPerPage
    const currentVideos = demoVideos.slice(startIndex, endIndex)

    return (
      <>
        <h1 className="text-3xl font-bold text-center mb-2">Choose your UGC videos</h1>
        <p className="text-muted-foreground text-center mb-4">Select UGC videos for your hooks</p>

        {error && <div className="bg-destructive/15 text-destructive p-4 rounded-md mb-6 w-full max-w-xl">{error}</div>}

        <div className="flex justify-center items-center mb-8">
          <button
            onClick={handlePrevPage}
            disabled={currentPage === 1}
            className="p-1 rounded-full disabled:opacity-50"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <span className="mx-4 text-sm">
            Page {currentPage} of {Math.max(1, totalPages)}
          </span>
          <button
            onClick={handleNextPage}
            disabled={currentPage >= totalPages}
            className="p-1 rounded-full disabled:opacity-50"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2">Loading videos...</span>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 mb-12 w-full max-w-6xl">
            {currentVideos.length > 0 ? (
              currentVideos.map((video) => (
                <div
                  key={video.id}
                  className={`relative aspect-[9/16] rounded-md overflow-hidden cursor-pointer border-2 ${
                    selectedVideo === video.id ? "border-black" : "border-transparent"
                  }`}
                  onClick={() => selectVideo(video.id)}
                >
                  <video
                    src={video.url}
                    className="w-full h-full object-cover"
                    preload="metadata"
                    muted
                    playsInline
                    onMouseOver={(e) => e.currentTarget.play()}
                    onMouseOut={(e) => {
                      e.currentTarget.pause()
                      e.currentTarget.currentTime = 0
                    }}
                  />
                  {selectedVideo === video.id && (
                    <div className="absolute top-2 right-2 h-6 w-6 rounded-full bg-black flex items-center justify-center">
                      <Check className="h-4 w-4 text-white" />
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-12 text-muted-foreground">
                No videos found. Please try again later.
              </div>
            )}
            
            {/* None card */}
            <div
              className={`relative aspect-[9/16] rounded-md overflow-hidden cursor-pointer border-2 border-dashed flex items-center justify-center ${
                selectedVideo === "none" ? "border-black bg-gray-50" : "border-gray-300 bg-gray-50"
              }`}
              onClick={() => selectVideo("none")}
            >
              <div className="flex flex-col items-center justify-center text-center">
                <X className="h-8 w-8 text-gray-400 mb-2" />
                <span className="text-sm font-medium text-gray-600">None</span>
              </div>
              {selectedVideo === "none" && (
                <div className="absolute top-2 right-2 h-6 w-6 rounded-full bg-black flex items-center justify-center">
                  <Check className="h-4 w-4 text-white" />
                </div>
              )}
            </div>
          </div>
        )}
      </>
    )
  }

  // Uploaded videos step
  const renderUploadedVideosStep = () => {
    return (
      <>
        <h1 className="text-3xl font-bold text-center mb-2">Uploaded videos</h1>
        <p className="text-muted-foreground text-center mb-8">Select your uploaded videos</p>

        {error && <div className="bg-destructive/15 text-destructive p-4 rounded-md mb-6 w-full max-w-xl">{error}</div>}

        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2">Loading uploaded videos...</span>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 mb-12 w-full max-w-6xl">
            {uploadedVideos.length > 0 ? (
              uploadedVideos.slice(0, 12).map((video) => (
                <div
                  key={video.id}
                  className={`relative aspect-[9/16] rounded-md overflow-hidden cursor-pointer border-2 ${
                    selectedUploadedVideo === video.id ? "border-black" : "border-transparent"
                  }`}
                  onClick={() => selectUploadedVideo(video.id)}
                >
                  <video
                    src={video.url}
                    className="w-full h-full object-cover"
                    preload="metadata"
                    muted
                    playsInline
                    onMouseOver={(e) => e.currentTarget.play()}
                    onMouseOut={(e) => {
                      e.currentTarget.pause()
                      e.currentTarget.currentTime = 0
                    }}
                  />
                  {selectedUploadedVideo === video.id && (
                    <div className="absolute top-2 right-2 h-6 w-6 rounded-full bg-black flex items-center justify-center">
                      <Check className="h-4 w-4 text-white" />
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-12 text-muted-foreground">
                No uploaded videos found. Please try again later.
              </div>
            )}
            
            {/* None card */}
            <div
              className={`relative aspect-[9/16] rounded-md overflow-hidden cursor-pointer border-2 border-dashed flex items-center justify-center ${
                selectedUploadedVideo === "none" ? "border-black bg-gray-50" : "border-gray-300 bg-gray-50"
              }`}
              onClick={() => selectUploadedVideo("none")}
            >
              <div className="flex flex-col items-center justify-center text-center">
                <X className="h-8 w-8 text-gray-400 mb-2" />
                <span className="text-sm font-medium text-gray-600">None</span>
              </div>
              {selectedUploadedVideo === "none" && (
                <div className="absolute top-2 right-2 h-6 w-6 rounded-full bg-black flex items-center justify-center">
                  <Check className="h-4 w-4 text-white" />
                </div>
              )}
            </div>
          </div>
        )}
      </>
    )
  }

  // Product demos step
  const renderDemosStep = () => {
    return (
      <>
        <h1 className="text-3xl font-bold text-center mb-2">Product demos</h1>
        <p className="text-muted-foreground text-center mb-8">Select your product demos</p>

        {error && <div className="bg-destructive/15 text-destructive p-4 rounded-md mb-6 w-full max-w-xl">{error}</div>}

        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2">Loading demos...</span>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 mb-12 w-full max-w-6xl">
            {demoVideos.length > 0 ? (
              demoVideos.slice(0, 12).map((video) => (
                <div
                  key={video.id}
                  className={`relative aspect-[9/16] rounded-md overflow-hidden cursor-pointer ${
                    selectedDemo === video.id ? "ring-2 ring-black" : ""
                  }`}
                  onClick={() => selectDemo(video.id)}
                >
                  <video src={video.url} className="w-full h-full object-cover" preload="metadata" muted playsInline />
                  {selectedDemo === video.id && (
                    <div className="absolute top-2 right-2 h-6 w-6 rounded-full bg-white flex items-center justify-center">
                      <Check className="h-4 w-4 text-black" />
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-12 text-muted-foreground">
                No demos found. Please try again later.
              </div>
            )}
            
            {/* None card */}
            <div
              className={`relative aspect-[9/16] rounded-md overflow-hidden cursor-pointer border-2 border-dashed flex items-center justify-center ${
                selectedDemo === "none" ? "border-black bg-gray-50" : "border-gray-300 bg-gray-50"
              }`}
              onClick={() => selectDemo("none")}
            >
              <div className="flex flex-col items-center justify-center text-center">
                <X className="h-8 w-8 text-gray-400 mb-2" />
                <span className="text-sm font-medium text-gray-600">None</span>
              </div>
              {selectedDemo === "none" && (
                <div className="absolute top-2 right-2 h-6 w-6 rounded-full bg-black flex items-center justify-center">
                  <Check className="h-4 w-4 text-white" />
                </div>
              )}
            </div>
          </div>
        )}
      </>
    )
  }

  return (
    <div className="w-full flex flex-col items-center justify-center p-6 bg-gray-50">
      <div className="w-full max-w-6xl flex flex-col items-center">
        {step === "format" && renderFormatStep()}
        {step === "products" && renderProductsStep()}
        {step === "videos" && renderVideosStep()}
        {step === "uploadedVideos" && renderUploadedVideosStep()}
        {step === "demos" && renderDemosStep()}

        <div className="flex gap-4">
          <Button variant="outline" className="px-8 rounded-full" onClick={handleBack}>
            Back
          </Button>
          <Button
            className={`px-8 rounded-full ${
              step === "demos"
                ? "bg-[#0F8BFF]"
                : step === "videos"
                  ? "bg-blue-400 hover:bg-blue-500"
                  : "bg-[#0F8BFF]"
            } text-white`}
            onClick={handleContinue}
            disabled={
              isLoading ||
              (step === "products" && !selectedProduct) ||
              (step === "videos" && !selectedVideo) ||
              (step === "uploadedVideos" && !selectedUploadedVideo) ||
              (step === "demos" && !selectedDemo)
            }
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Fetching info
              </>
            ) : step === "demos" ? (
              "Create Campaign"
            ) : (
              "Continue"
            )}
          </Button>
        </div>
      </div>

      <Dialog open={isAddProductDialogOpen} onOpenChange={setIsAddProductDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Product</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="product-name">Product Name</Label>
              <Input
                id="product-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter product name"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="product-description">Description</Label>
              <Textarea
                id="product-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter product description"
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddProductDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddProduct} disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                "Add Product"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
