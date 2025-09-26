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
import { Switch } from "@/components/ui/switch"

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
  type: "ugc" | "avatar" | "uploaded" // Add type field
}

export default function CreateCampaignPage() {
  const router = useRouter()
  const jwtToken = localStorage.getItem("jwtToken")
  const user = localStorage.getItem("user")
  const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL
  const [step, setStep] = useState<"format" | "products" | "videos" | "demos" | "tiktokapitype">("format")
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
  const [ugcVideos, setUgcVideos] = useState<VideoItem[]>([])
  const [avatarVideos, setAvatarVideos] = useState<VideoItem[]>([])
  const [uploadedVideos, setUploadedVideos] = useState<VideoItem[]>([])
  const [generatingVideos, setGeneratingVideos] = useState<VideoItem[]>([])
  const [selectedVideos, setSelectedVideos] = useState<string[]>([])
  const [selectedDemos, setSelectedDemos] = useState<string[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const videosPerPage = 12
  const [publishNow, setPublishNow] = useState(true)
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
      const jwtToken = localStorage.getItem("jwtToken") || "{}"

      // Fetch all videos using the combined API
      const res = await fetch(`${baseUrl}/get-all-videos-combined/`, {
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

      // Process videos and categorize them by type
      const ugcVideosWithType = (data.videos || [])
        .filter((video: any) => video.type === "ugc_video")
        .map((video: any) => ({
          ...video,
          type: "ugc" as const
        }))
      
      const avatarVideosWithType = (data.videos || [])
        .filter((video: any) => video.type === "default_avatar")
        .map((video: any) => ({
          ...video,
          type: "avatar" as const
        }))
      
      const uploadedVideosWithType = (data.videos || [])
        .filter((video: any) => video.type === "uploaded_video")
        .map((video: any) => ({
          ...video,
          type: "uploaded" as const
        }))

      setUgcVideos(ugcVideosWithType)
      setAvatarVideos(avatarVideosWithType)
      setUploadedVideos(uploadedVideosWithType)

      // Clear the generatingVideos array since they should now be in ugcVideos
      setGeneratingVideos((prev) => prev.filter((video) => video.status === "generating" || video.status === "pending"))
    } catch (err) {
      console.error("Error fetching videos", err)
      setError("Error loading videos. Please try again.")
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
      setStep("videos")
    } else if (step === "videos") {
      setStep("products")
    } else if (step === "products") {
      setStep("format")
    }else if (step === "tiktokapitype") {
      setStep("demos")
    }else {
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
      setStep("demos")
      fetchDemos()
    }else if (step === "demos") {
      setStep("tiktokapitype")
    }else {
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
    setSelectedVideos(prev => {
      if (prev.includes(videoId)) {
        return prev.filter(id => id !== videoId)
      } else {
        return [...prev, videoId]
      }
    })
  }

  const selectDemo = (videoId: string) => {
    setSelectedDemos(prev => {
      if (prev.includes(videoId)) {
        return prev.filter(id => id !== videoId)
      } else {
        return [...prev, videoId]
      }
    })
  }

  const handleNextPage = () => {
    const allVideos = [...uploadedVideos, ...ugcVideos, ...avatarVideos]
    const totalPages = Math.ceil(allVideos.length / videosPerPage)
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
      
      // Categorize selected videos by type
      const allVideos = [...uploadedVideos, ...ugcVideos, ...avatarVideos]
      const uploadedVideoIds: number[] = []
      const ugcVideoIds: number[] = []
      const defaultAvatarIds: number[] = []

      selectedVideos.forEach(selectedId => {
        const video = allVideos.find(v => v.id === selectedId)
        if (video) {
          const videoId = parseInt(selectedId)
          switch (video.type) {
            case "uploaded":
              uploadedVideoIds.push(videoId)
              break
            case "ugc":
              ugcVideoIds.push(videoId)
              break
            case "avatar":
              defaultAvatarIds.push(videoId)
              break
          }
        }
      })
      
      const response = await fetch(`${baseUrl}/create-campaign/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          email: tokenuser?.user?.email,
          productId: selectedProduct,
          demoVideoIds: selectedDemos.filter(id => id !== "none").map(id => parseInt(id)),
          name: selectedProductName,
          description: selectedProductDescription,
          uploadedVideoIds: uploadedVideoIds,
          ugcVideoIds: ugcVideoIds,
          defaultAvatarIds: defaultAvatarIds,
          selected_tiktok_account_id: selectedAccountId,
          api_type:publishNow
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
    // Combine all videos in the specified order: uploaded, ugc, then avatar
    const allVideos = [...uploadedVideos, ...ugcVideos, ...avatarVideos]
    const totalPages = Math.ceil(allVideos.length / videosPerPage)
    const startIndex = (currentPage - 1) * videosPerPage
    const endIndex = startIndex + videosPerPage
    const currentVideos = allVideos.slice(startIndex, endIndex)

    const getTypeBadge = (type: string) => {
      switch (type) {
        case "ugc":
          return (
            <div className="absolute top-2 left-2 bg-blue-500 text-white text-xs px-2 py-1 rounded-md font-medium">
              UGC
            </div>
          )
        case "avatar":
          return (
            <div className="absolute top-2 left-2 bg-green-500 text-white text-xs px-2 py-1 rounded-md font-medium">
              Avatar
            </div>
          )
        case "uploaded":
          return (
            <div className="absolute top-2 left-2 bg-purple-500 text-white text-xs px-2 py-1 rounded-md font-medium">
              Uploaded
            </div>
          )
        default:
          return null
      }
    }

    return (
      <div className="w-full flex flex-col items-center pt-8">
        {/* Header Section */}
        <div className="w-full text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Choose your videos</h1>
          <p className="text-muted-foreground mb-6">Select videos for your hooks (you can select multiple)</p>

          {/* Video Type Legend */}
          <div className="flex justify-center items-center gap-4 mb-6">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-500 rounded"></div>
              <span className="text-sm text-gray-600">UGC Videos</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded"></div>
              <span className="text-sm text-gray-600">Avatar Videos</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-purple-500 rounded"></div>
              <span className="text-sm text-gray-600">Uploaded Videos</span>
            </div>
          </div>

          {error && <div className="bg-destructive/15 text-destructive p-4 rounded-md mb-6 w-full max-w-xl mx-auto">{error}</div>}
        </div>

        {/* Pagination Section */}
        <div className="flex justify-center items-center mb-8">
          <button
            onClick={handlePrevPage}
            disabled={currentPage === 1}
            className="p-1 rounded-full disabled:opacity-50 hover:bg-gray-100 transition-colors"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <span className="mx-4 text-sm font-medium">
            Page {currentPage} of {Math.max(1, totalPages)}
          </span>
          <button
            onClick={handleNextPage}
            disabled={currentPage >= totalPages}
            className="p-1 rounded-full disabled:opacity-50 hover:bg-gray-100 transition-colors"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {/* Video Grid Section */}
        <div className="w-full flex justify-center mb-8">
          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="ml-2">Loading videos...</span>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 w-full max-w-6xl">
              {currentVideos.length > 0 ? (
                currentVideos.map((video) => (
                  <div
                    key={`${video.type}-${video.id}`}
                    className={`relative aspect-[9/16] rounded-md overflow-hidden cursor-pointer border-2 transition-all ${
                      selectedVideos.includes(video.id) ? "border-black shadow-lg" : "border-transparent hover:border-gray-300"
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
                    {getTypeBadge(video.type)}
                    {selectedVideos.includes(video.id) && (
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
            </div>
          )}
        </div>
        
        {/* Footer Section */}
        {selectedVideos.length > 0 && (
          <div className="text-center mb-8 text-sm text-muted-foreground">
            {selectedVideos.length} video{selectedVideos.length > 1 ? 's' : ''} selected
          </div>
        )}
      </div>
    )
  }

  // Product demos step
  const renderDemosStep = () => {
    return (
      <>
        <h1 className="text-3xl font-bold text-center mb-2">Product demos</h1>
        <p className="text-muted-foreground text-center mb-8">Select your product demos (you can select multiple)</p>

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
                  className={`relative aspect-[9/16] rounded-md overflow-hidden cursor-pointer border-2 ${
                    selectedDemos.includes(video.id) ? "border-black" : "border-transparent"
                  }`}
                  onClick={() => selectDemo(video.id)}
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
                  {selectedDemos.includes(video.id) && (
                    <div className="absolute top-2 right-2 h-6 w-6 rounded-full bg-black flex items-center justify-center">
                      <Check className="h-4 w-4 text-white" />
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-12 text-muted-foreground">
                No demos found. Please try again later.
              </div>
            )}
          </div>
        )}
        
        {selectedDemos.length > 0 && (
          <div className="text-center mb-4 text-sm text-muted-foreground">
            {selectedDemos.length} demo{selectedDemos.length > 1 ? 's' : ''} selected
          </div>
        )}
      </>
    )
  }

  //select tiktok type to upload video
  const renderTiktokAPiType = () => {    
    return (
      <div className="w-full flex flex-col items-center pt-8">
        <div className="w-full text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Choose Tiktok Campaign Publish type </h1>
         
            <div className="flex flex-col gap-3 p-4 w-128 mt-28 rounded-2xl border border-gray-200 shadow-sm bg-white">
            <div className="flex items-center justify-between">
              <span className="text-base font-semibold text-gray-900">
                Publish Immediately
              </span>
              <Switch
                checked={publishNow}
                onCheckedChange={setPublishNow}
                className="data-[state=checked]:bg-blue-600"
              />
            </div>

            {/* Description */}
            {publishNow ? (
              <Label className="text-sm text-start font-medium text-blue-600">
                Will publish directly to TikTok Feed
              </Label>
            ) : (
              <Label className="text-sm text-start font-medium text-orange-600">
                Will save as a Draft in TikTok
              </Label>
            )}
            </div>


          {error && <div className="bg-destructive/15 text-destructive p-4 rounded-md mb-6 w-full max-w-xl mx-auto">{error}</div>}
        </div>
        
       
      </div>
    )
  }
  return (
    <div className="w-full flex flex-col items-center justify-start p-6 bg-gray-50 min-h-screen pt-12">
      <div className="w-full max-w-6xl flex flex-col items-center">
        {step === "format" && renderFormatStep()}
        {step === "products" && renderProductsStep()}
        {step === "videos" && renderVideosStep()}
        {step === "demos" && renderDemosStep()}
        {step === "tiktokapitype" && renderTiktokAPiType()}

        {/* Navigation Buttons */}
        <div className="flex gap-4 mt-8 mb-8">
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
              (step === "products" && !selectedProduct)
            }
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Fetching info
              </>
            ) : step === "tiktokapitype" ? (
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
