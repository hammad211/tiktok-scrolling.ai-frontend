"use client"

import type React from "react"
import { useState, useEffect, useRef } from "react"
import { Upload, HelpCircle, ArrowUpRight, Loader2, Plus, Pencil, Trash } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

type Section = "demos" | "uploaded-videos" | "connected-accounts" | "team-members" | "products"
interface Video {
  id: string
  url: string
}

interface Product {
  id: number
  name: string
  description: string
}

interface UploadingVideo {
  id: string
  file: File
  progress: number
}

export default function ProductDemosPage() {
  const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL || ""
  const CLIENT_KEYY = process.env.NEXT_PUBLIC_TIKTOK_CLIENT_KEY ||""
  const CLIENT_SECRET = process.env.NEXT_PUBLIC_TIKTOK_CLIENT_SECRET || ""
  const REDIRECT_URI = process.env.NEXT_PUBLIC_REDIRECT_URL || ""

  const [activeSection, setActiveSection] = useState<Section>("products") // Set products as default active section
  const [dragActive, setDragActive] = useState(false)
  const [demos, setVideos] = useState<Video[]>([])
  const [uploadedVideos, setUploadedVideos] = useState<Video[]>([])
  const [uploadingVideos, setUploadingVideos] = useState<UploadingVideo[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Products state
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)

  const [currentProduct, setCurrentProduct] = useState<Product | null>(null)
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [jwtToken, setJwtToken] = useState("")
  const [user, setUser] = useState<any>(null)

  const [tiktokAccount, setTiktokAccount] = useState<{
    name: string
    avatar_url: string
  } | null>(null)
  const [tiktokToken, setTiktokToken] = useState<string | null>(null)

  // Add state for multiple TikTok accounts
  const [connectedAccounts, setConnectedAccounts] = useState<any[]>([])
  const [isLoadingAccounts, setIsLoadingAccounts] = useState(false)

  // Get JWT token and user from localStorage
  useEffect(() => {
    setJwtToken(localStorage.getItem("jwtToken") || "")
    setUser(JSON.parse(localStorage.getItem("user") || "{}"))
  }, [])

  // Helper function to check if a token is expired
  const isTokenExpired = (username: string): boolean => {
    try {
      const storedExpiry = localStorage.getItem(`tiktok_token_expiry_${username}`)
      if (!storedExpiry) {
        return true // If no expiry stored, consider it expired
      }
      
      const expiryTime = new Date(storedExpiry)
      const currentTime = new Date()
      
      // Add a 5-minute buffer to refresh tokens before they actually expire
      const bufferTime = 5 * 60 * 1000 // 5 minutes in milliseconds
      const timeUntilExpiry = expiryTime.getTime() - currentTime.getTime()
      
      return timeUntilExpiry <= bufferTime
    } catch (error) {
      console.error(`Error checking token expiry for ${username}:`, error)
      return true // If there's an error, consider it expired
    }
  }

  // Helper function to store token expiry time
  const storeTokenExpiry = (username: string, expiresAt: string) => {
    try {
      localStorage.setItem(`tiktok_token_expiry_${username}`, expiresAt)
      console.log(`Stored token expiry for ${username}: ${expiresAt}`)
    } catch (error) {
      console.error(`Error storing token expiry for ${username}:`, error)
    }
  }

  // Function to refresh TikTok tokens for all connected accounts using backend API
  const refreshAllConnectedAccountTokens = async () => {
    try {
      // Get user email with fallback
      let userEmail = user?.user?.email
      if (!userEmail) {
        const userRaw = localStorage.getItem("user")
        const tokenUser = userRaw ? JSON.parse(userRaw) : {}
        userEmail = tokenUser?.user?.email
      }
      
      if (!userEmail) {
        console.error("No user email found for token refresh")
        return
      }

      // First, get all connected accounts
      const accountsResponse = await fetch(`${baseUrl}/get-all-accounts/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          email: userEmail,
        }),
      })

      if (accountsResponse.ok) {
        const accountsData = await accountsResponse.json()
        const accounts = Array.isArray(accountsData.accounts) ? accountsData.accounts : []
        
        console.log(`Found ${accounts.length} connected accounts to check for token refresh`)
        
        let refreshCount = 0
        
        // Check and refresh tokens only for expired accounts
        for (const account of accounts) {
          try {
            const username = account.username || account.display_name || `account_${account.id}`
            
            // Check if token is expired before making API call
            if (isTokenExpired(username)) {
              console.log(`Token expired for account ${username} (ID: ${account.id}), refreshing...`)
              
              const refreshResponse = await fetch(`${baseUrl}/refresh-tiktok-token/`, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${jwtToken}`,
                },
                body: JSON.stringify({
                  email: userEmail,
                  account_id: account.id,
                }),
              })

              if (refreshResponse.ok) {
                const refreshData = await refreshResponse.json()
                console.log(`Successfully refreshed token for account ${username}:`, refreshData)
                
                // Store the new expiry time
                if (refreshData.expires_at) {
                  storeTokenExpiry(username, refreshData.expires_at)
                }
                
                refreshCount++
              } else {
                const errorData = await refreshResponse.json()
                console.error(`Failed to refresh token for account ${username}:`, errorData)
              }
            } else {
              console.log(`Token still valid for account ${username} (ID: ${account.id}), skipping refresh`)
            }
          } catch (error) {
            console.error(`Error checking/refreshing token for account ${account.id}:`, error)
          }
        }
        
        console.log(`Token refresh completed. Refreshed ${refreshCount} out of ${accounts.length} accounts`)
        
        // After refreshing expired tokens, fetch the updated connected accounts
        if (refreshCount > 0) {
          fetchConnectedAccounts()
        }
      } else {
        console.error("Failed to fetch connected accounts for token refresh")
      }
    } catch (error) {
      console.error("Error refreshing connected account tokens:", error)
    }
  }


  // Fetch products when component mounts
  useEffect(() => {
    if (jwtToken && user?.user?.email) {
      fetchUserProducts()
      // Add a small delay to ensure user object is properly loaded
      setTimeout(() => {
        fetchConnectedAccounts()
      }, 100)
    }
  }, [jwtToken, user])

  useEffect(() => {
    console.log("Component mounted")
    const urlParams = new URLSearchParams(window.location.search)
    const code = urlParams.get("code")

    if (code) {
      console.log("TikTok Code:", code)
      localStorage.setItem("tiktok_code", code)

      const fetchAccessToken = async () => {
        try {
          const response = await fetch("https://open.tiktokapis.com/v2/oauth/token/", {
              method: "POST",
              headers: {
                "Content-Type": "application/x-www-form-urlencoded",
                "Cache-Control": "no-cache",
              },
              body: new URLSearchParams({
                client_key: CLIENT_KEYY,
                client_secret: CLIENT_SECRET,
                code: code,
                grant_type: "authorization_code",
                redirect_uri: REDIRECT_URI,
              }),
            })

          const result = await response.json()
          console.log("Access Token Response:", result)

          if (result.access_token) {
            setTiktokToken(result.access_token)
            localStorage.setItem("tiktok_access_token", result.access_token)
            
            // Store refresh token if available
            if (result.refresh_token) {
              localStorage.setItem("tiktok_refresh_token", result.refresh_token)
            }
            
            fetchTikTokUserInfo(result.access_token, result.refresh_token || "")
          }
        } catch (error) {
          console.error("Error fetching access token:", error)
        }
      }

      fetchAccessToken()
    } else {
      // Check if we have a stored token
      const storedToken = localStorage.getItem("tiktok_access_token")
      const storedRefreshToken = localStorage.getItem("tiktok_refresh_token") || ""
      if (storedToken) {
        setTiktokToken(storedToken)
        fetchTikTokUserInfo(storedToken, storedRefreshToken)
      }
    }
  }, [])


  const fetchTikTokUserInfo = async (accessToken: string, refreshToken: string = "") => {
    try {
      const response = await fetch(
        "https://open.tiktokapis.com/v2/user/info/?fields=open_id,union_id,avatar_url,display_name",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
        },
      )

      const data = await response.json()
      console.log("TikTok User Info:", data)

      if (data.data && data.data.user) {
        setTiktokAccount({
          name: data.data.user.display_name || "",
          avatar_url: data.data.user.avatar_url || "",
        })

        // Store in localStorage for persistence
        localStorage.setItem(
          "tiktok_account",
          JSON.stringify({
            name: data.data.user.display_name || "",
            avatar_url: data.data.user.avatar_url || "",
            email: data.data.user.email || "Not provided",
            username: data.data.user.username || "",
            open_id: data.data.user.open_id || "",
          }),
        )

        // Add API call to store account details on backend
        try {
          const user = JSON.parse(localStorage.getItem("user") || "{}");
          const addAccountResponse = await fetch(`${baseUrl}/add-account/`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${jwtToken}`,
            },
            body: JSON.stringify({
              email: user?.user?.email,
              access_token: accessToken,
              refresh_token: refreshToken, // Use the actual refresh token from TikTok response
              avatar_url: data.data.user.avatar_url || "",
              username: data.data.user.display_name || data.data.user.username || "",
            }),
          })

          if (addAccountResponse.ok) {
            const addAccountData = await addAccountResponse.json()
            console.log("Account details stored successfully on backend:", addAccountData)
            
            // Store expiry time if provided in the response
            if (addAccountData.expires_at && addAccountData.username) {
              storeTokenExpiry(addAccountData.username, addAccountData.expires_at)
            }
            
            // Refresh the connected accounts list
            fetchConnectedAccounts()
          } else {
            console.error("Failed to store account details on backend")
          }
        } catch (error) {
          console.error("Error storing account details on backend:", error)
        }
      }
    } catch (error) {
      console.error("Error fetching TikTok user info:", error)
    }
  }

  const fetchUserProducts = async () => {
    setIsLoading(true)
    try {
      const response = await fetch(`${baseUrl}/products/user/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          email: user?.user?.email,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setProducts(data.products)
      } else {
        const data = await response.json()
        console.error("Failed to fetch products:", data.error)
      }
    } catch (error) {
      console.error("Error fetching products:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!name || !description) return

    setIsLoading(true)

    try {
      const response = await fetch(`${baseUrl}/products/create/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          email: user?.user?.email,
          name: name,
          description: description,
        }),
      })

      if (response.ok) {
        // Refresh the products list
        fetchUserProducts()
        setName("")
        setDescription("")
        setOpen(false)
      } else {
        const data = await response.json()
        alert(data.error || "Failed to create product")
        console.error("Failed to create product:", data.error)
      }
    } catch (error) {
      console.error("Error creating product:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleEditProduct = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!currentProduct || !name || !description) return

    setIsLoading(true)

    try {
      const response = await fetch(`${baseUrl}/products/edit/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          email: user?.user?.email,
          product_id: currentProduct.id,
          name: name,
          description: description,
        }),
      })

      if (response.ok) {
        // Update the product in the local state
        setProducts(products.map((p) => (p.id === currentProduct.id ? { ...p, name, description } : p)))
        setEditOpen(false)
        setCurrentProduct(null)
      } else {
        const data = await response.json()
        alert(data.error || "Failed to update product")
        console.error("Failed to update product:", data.error)
      }
    } catch (error) {
      console.error("Error updating product:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteProduct = async (productId: number) => {
    if (!confirm("Are you sure you want to delete this product?")) return

    try {
      const response = await fetch(`${baseUrl}/products/delete/${productId}/`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          email: user?.user?.email,
        }),
      })

      if (response.ok) {
        // Remove the product from the local state
        setProducts(products.filter((product) => product.id !== productId))
      } else {
        const data = await response.json()
        alert(data.error || "Failed to delete product")
      }
    } catch (error) {
      console.error("Error deleting product:", error)
      alert("An error occurred while deleting the product")
    }
  }

  const openEditModal = (product: Product) => {
    setCurrentProduct(product)
    setName(product.name)
    setDescription(product.description)
    setEditOpen(true)
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const getData = async (endpoint: string, method: "images" | "demos" | "uploaded-videos") => {
    try {
      localStorage.removeItem("selectedImageId")
      const user = JSON.parse(localStorage.getItem("user") || "{}")
      const jwtToken = localStorage.getItem("jwtToken") || "{}"
      
      let requestBody: any = { email: user?.user?.email }
      
      // Add latest parameter for uploaded videos API
      if (method === "uploaded-videos") {
        requestBody = { ...requestBody, latest: true }
      }
      
      const res = await fetch(`${baseUrl}/${endpoint}/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify(requestBody),
      })

      if (!res.ok) {
        if (res.status === 404) {
          console.log(`API endpoint ${endpoint} not found. Using empty data for ${method}`)
          if (method === "demos") {
            setVideos([])
          } else if (method === "uploaded-videos") {
            setUploadedVideos([])
          }
          return
        }
        throw new Error(`HTTP error! status: ${res.status}`)
      }
      
      const data = await res.json()
      console.log(`API Response for ${method}:`, data)

      if (method === "demos") {
        setVideos(data.demos || [])
      } else if (method === "uploaded-videos") {
        console.log("Setting uploaded videos:", data.uploaded_videos)
        setUploadedVideos(data.uploaded_videos || [])
      }
    } catch (err) {
      console.error(`Error fetching ${method}`, err)
      // Set empty arrays on error to show the UI
      if (method === "demos") {
        setVideos([])
      } else if (method === "uploaded-videos") {
        setUploadedVideos([])
      }
    }
  }

  useEffect(() => {
    if (activeSection === "demos") {
      getData("get-all-demos-by-id", "demos")
    } else if (activeSection === "uploaded-videos") {
      getData("get-all-uploaded-videos-by-id", "uploaded-videos")
    } else if (activeSection === "connected-accounts") {
      // Refresh tokens for all connected accounts when user navigates to connected accounts
      refreshAllConnectedAccountTokens()
    }
  }, [activeSection])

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

      // Determine upload endpoint based on active section
      const uploadEndpoint = activeSection === "uploaded-videos" ? "upload-uploaded-videos" : "upload-demos"

      // Upload the file
      const response = await fetch(`${baseUrl}/${uploadEndpoint}/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${jwtToken}`,
        },
        body: formData,
      })

      if (!response.ok) {
        if (response.status === 404) {
          console.log(`Upload endpoint ${uploadEndpoint} not found. Showing success message.`)
          // Show success message even if backend endpoint doesn't exist
          alert("Video uploaded successfully! (Backend endpoint not implemented yet)")
        } else {
          throw new Error(`Upload failed with status: ${response.status}`)
        }
      } else {
        const result = await response.json()

        // Add the new video to the appropriate list
        if (activeSection === "uploaded-videos") {
          // For uploaded videos, we refresh the list since the backend doesn't return the video object
          // Refresh the uploaded videos list
          getData("get-all-uploaded-videos-by-id", "uploaded-videos")
        } else {
          if (result.demo) {
            setVideos((prev) => [result.demo, ...prev])
          }
          // Refresh the demos list
          getData("get-all-demos-by-id", "demos")
        }
      }

      // Remove from uploading videos
      setUploadingVideos((prev) => prev.filter((video) => video.id !== tempId))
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
  const handleConnectTikTok = () => {
    const CLIENT_KEY = CLIENT_KEYY
    const SCOPE = "video.publish,video.upload"
    const STATE = "secure_random_state"

    const auth_url = `https://www.tiktok.com/v2/auth/authorize/?client_key=${CLIENT_KEY}&scope=${encodeURIComponent(
      SCOPE,
    )}&response_type=code&redirect_uri=${encodeURIComponent(REDIRECT_URI)}&state=${STATE}`

    // Redirect the user to TikTok OAuth page
    window.location.href = auth_url
  }

  // Add function to disconnect a specific account
  const handleDisconnectAccount = async (accountId: string) => {
    try {
      // Get user email with fallback
      let userEmail = user?.user?.email
      if (!userEmail) {
        const userRaw = localStorage.getItem("user")
        const tokenUser = userRaw ? JSON.parse(userRaw) : {}
        userEmail = tokenUser?.user?.email
      }
      
      if (!userEmail) {
        console.error("No user email found for disconnect")
        return
      }
      
      const response = await fetch(`${baseUrl}/disconnect-account/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          email: userEmail,
          account_id: parseInt(accountId),
        }),
      })

      if (response.ok) {
        const data = await response.json()
        console.log("Account disconnected successfully:", data.message)
        console.log("Remaining accounts:", data.remaining_accounts)
        
        // Refresh the accounts list
        fetchConnectedAccounts()
      } else {
        const errorData = await response.json()
        
        // Handle specific error cases
        if (response.status === 404) {
          if (errorData.error === "Email and account_id are required") {
            console.error("Missing required parameters:", errorData.error)
          } else if (errorData.error === "TikTok account not found or doesn't belong to this user") {
            console.error("Account not found or unauthorized:", errorData.error)
          } else {
            console.error("Not found:", errorData.error)
          }
        } else if (response.status === 405) {
          console.error("Method not allowed:", errorData.error)
        } else if (response.status === 500) {
          console.error("Internal server error:", errorData.error)
          if (errorData.details) {
            console.error("Error details:", errorData.details)
          }
        } else {
          console.error("Failed to disconnect account:", errorData)
        }
      }
    } catch (error) {
      console.error("Error disconnecting account:", error)
    }
  }

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const section = urlParams.get("section");
    if (section && ["products", "demos", "uploaded-videos", "connected-accounts", "team-members"].includes(section)) {
      setActiveSection(section as Section);
    }
  }, []);

  // Add function to fetch connected accounts
  const fetchConnectedAccounts = async () => {
    setIsLoadingAccounts(true)
    try {
      console.log("Fetching connected accounts for user:", user)
      console.log("User email:", user?.user?.email)
      
      // Fallback to get user from localStorage if user state is not available
      let userEmail = user?.user?.email
      if (!userEmail) {
        const userRaw = localStorage.getItem("user")
        const tokenUser = userRaw ? JSON.parse(userRaw) : {}
        userEmail = tokenUser?.user?.email
        console.log("Fallback user email:", userEmail)
      }
      
      if (!userEmail) {
        console.error("No user email found")
        setConnectedAccounts([])
        return
      }
      
      const response = await fetch(`${baseUrl}/get-all-accounts/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          email: userEmail,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setConnectedAccounts(Array.isArray(data.accounts) ? data.accounts : [])
        
        // If we have connected accounts, check if we need to refresh tokens for any of them
        if (Array.isArray(data.accounts) && data.accounts.length > 0) {
          // Check if we have a stored TikTok account and refresh if needed
          const storedTikTokAccount = localStorage.getItem("tiktok_account")
          if (storedTikTokAccount) {
            const storedRefreshToken = localStorage.getItem("tiktok_refresh_token")
            if (storedRefreshToken) {
              // Check if the stored account matches any connected account
              const tiktokAccountData = JSON.parse(storedTikTokAccount)
              const matchingAccount = data.accounts.find((account: any) => 
                account.username === tiktokAccountData.username || 
                account.username === tiktokAccountData.name
              )
              
              if (matchingAccount) {
                // Update the TikTok account state with the connected account data
                setTiktokAccount({
                  name: matchingAccount.username,
                  avatar_url: matchingAccount.avatar_url || "",
                })
              }
            }
          }
          
          // Store expiry times for all accounts if they have them
          data.accounts.forEach((account: any) => {
            if (account.expires_at && account.username) {
              storeTokenExpiry(account.username, account.expires_at)
            }
          })
        }
      } else {
        const errorData = await response.json()
        console.error("Failed to fetch connected accounts:", errorData)
        console.error("Response status:", response.status)
        console.error("Email sent:", userEmail)
        setConnectedAccounts([])
      }
    } catch (error) {
      console.error("Error fetching connected accounts:", error)
      setConnectedAccounts([])
    } finally {
      setIsLoadingAccounts(false)
    }
  }

  return (
    <div className="flex h-screen bg-[#f5f5f0] w-full">
      {/* Sidebar */}
      <div className="w-60 min-w-60 border-r border-gray-300 bg-[#f5f5f0] p-4">
        <nav className="space-y-2">
          <button
            onClick={() => setActiveSection("products")}
            className={`pl-1 block w-full text-left py-2 rounded-[8px] ${
              activeSection === "products"
                ? "font-medium text-gray-900 border border-gray-300 bg-white"
                : "text-gray-700 hover:text-gray-900 hover:bg-gray-200"
            }`}
          >
            Products
          </button>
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

        {activeSection === "products" && (
          <div className="h-full">
            <div className="flex items-center mb-6">
              <h1 className="text-2xl font-bold text-gray-900">Products</h1>
              <HelpCircle className="ml-2 h-5 w-5 text-gray-400" />
            </div>

            {isLoading ? (
              <div className="flex justify-center items-center py-10">
                <Loader2 className="h-8 w-8 text-gray-500 animate-spin" />
              </div>
            ) : (
              <div className="space-y-4">
                {products.map((product) => (
                  <div
                    key={product.id}
                    className="bg-white rounded-lg border border-gray-200 p-4 flex justify-between items-center"
                  >
                    <div>
                      <h3 className="font-medium text-gray-900">{product.name}</h3>
                      <p className="text-gray-500 text-sm mt-1">{product.description}</p>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditModal(product)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-red-500 hover:text-red-600"
                        onClick={() => handleDeleteProduct(product.id)}
                      >
                        <Trash className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}

                <button
                  className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors"
                  onClick={() => setOpen(true)}
                >
                  <Plus className="h-4 w-4" />
                  Add new product
                </button>
              </div>
            )}

            {/* Add Product Modal */}
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Add new product</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleAddProduct} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Product name"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">What it does</Label>
                    <Textarea
                      id="description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Product X helps Y solve Z by doing..."
                      className="min-h-[100px]"
                      required
                    />
                    <p className="text-sm text-muted-foreground">
                      This information is used as context for generating hooks. The more, the better.
                    </p>
                  </div>
                  <div className="flex justify-end gap-2 mt-4">
                    <DialogClose asChild>
                      <Button type="button" variant="secondary">
                        Cancel
                      </Button>
                    </DialogClose>
                    <Button type="submit" disabled={isLoading}>
                      {isLoading ? "Adding..." : "Add product"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>

            {/* Edit Product Modal */}
            <Dialog open={editOpen} onOpenChange={setEditOpen}>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Edit Product</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleEditProduct} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-name">Name</Label>
                    <Input
                      id="edit-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Product name"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-description">What it does</Label>
                    <Textarea
                      id="edit-description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Product X helps Y solve Z by doing..."
                      className="min-h-[100px]"
                      required
                    />
                    <p className="text-sm text-muted-foreground">
                      This information is used as context for generating hooks. The more, the better.
                    </p>
                  </div>
                  <div className="flex justify-end gap-2 mt-4">
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => {
                        setEditOpen(false)
                        setCurrentProduct(null)
                      }}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" disabled={isLoading}>
                      {isLoading ? "Saving..." : "Save Changes"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        )}

        {activeSection === "uploaded-videos" && (
          <>
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center">
                <h1 className="text-2xl font-bold text-gray-900">Uploaded Hooks Videos</h1>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HelpCircle className="ml-2 h-5 w-5 text-gray-400 cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs p-3">
                      <div className="space-y-2">
                        <p className="text-sm">Upload your hook videos. These videos should be vertical, 10-15 seconds long.</p>
                        <p className="text-sm">If you need a video editing tool, I highly recommend CapCut. It's free.</p>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>

              <a href="#" className="flex items-center text-blue-500 hover:text-blue-600">
                How to create hook videos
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
                <p className="text-sm text-gray-500">Upload your hook video (MP4, MOV up to 100MB)</p>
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
                My Hook Videos<span className="text-gray-500 ml-2">({uploadedVideos.length + uploadingVideos.length})</span>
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
              {uploadedVideos.map(({ id, url }) => (
                <div key={id} className="relative rounded-lg overflow-hidden bg-gray-100 aspect-[9/16]">
                  <video src={url} controls className="w-full h-full object-cover" />
                </div>
              ))}

              {/* Empty State */}
              {uploadedVideos.length === 0 && uploadingVideos.length === 0 && (
                <div className="col-span-full flex flex-col items-center justify-center py-12 text-gray-500">
                  <Upload className="h-12 w-12 mb-4 text-gray-300" />
                  <p className="text-lg font-medium mb-2">No hook videos yet</p>
                  <p className="text-sm text-gray-400">Upload your first hook video to get started</p>
                </div>
              )}
            </div>
          </>
        )}

        {activeSection === "connected-accounts" && (
          <div className="h-full">
            <div className="flex items-center mb-6">
              <h1 className="text-2xl font-bold text-gray-900">Connected Accounts</h1>
              <HelpCircle className="ml-2 h-5 w-5 text-gray-400" />
            </div>
            <p className="text-gray-500 mb-4">
              To add multiple TikTok accounts: Go to tiktok.com and sign out, then come back here and click 'Connect TikTok'.
            </p>

            <div className="space-y-6">
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold">TikTok</h2>
                  <Button onClick={handleConnectTikTok} className="bg-[#000000] hover:bg-gray-900 text-white">
                    + Connect TikTok
                  </Button>
                </div>

                {isLoadingAccounts ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
                    <span className="ml-2 text-gray-500">Loading accounts...</span>
                  </div>
                ) : connectedAccounts.length > 0 ? (
                  <div className="space-y-3">
                    {connectedAccounts.map((account) => (
                      <div key={account.id} className="flex items-center justify-between p-3 border border-gray-100 rounded-lg">
                        <div className="flex items-center space-x-3">
                          {account.avatar_url ? (
                            <img
                              src={account.avatar_url}
                              alt={`${account.username} Profile`}
                              className="w-10 h-10 rounded-full object-cover border border-gray-200"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                              <span className="text-gray-500 text-sm font-medium">
                                {account.username ? account.username.charAt(0).toUpperCase() : "T"}
                              </span>
                            </div>
                          )}
                          <div>
                            <h3 className="font-medium text-gray-900">{account.username}</h3>
                            <p className="text-sm text-gray-500">Connected account</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-500 hover:text-red-600 hover:bg-red-50"
                            onClick={() => handleDisconnectAccount(account.id.toString())}
                          >
                            Disconnect
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-8">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="text-gray-400"
                      >
                        <path d="M21 8v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5Z"></path>
                        <path d="M10 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"></path>
                        <path d="m22 8-4-4"></path>
                        <path d="M18 16v.01"></path>
                      </svg>
                    </div>
                    <p className="text-gray-500 mb-4">No TikTok accounts connected</p>
                    <Button onClick={handleConnectTikTok} className="bg-[#000000] hover:bg-gray-900 text-white">
                      Connect TikTok
                    </Button>
                  </div>
                )}
              </div>

              {/* You can add more social platforms here */}
              <div className="bg-white rounded-lg border border-gray-200 p-6 opacity-50">
                <h2 className="text-xl font-semibold mb-4">Instagram</h2>
                <div className="flex flex-col items-center justify-center py-8">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-gray-400"
                    >
                      <rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect>
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"></line>
                    </svg>
                  </div>
                  <p className="text-gray-500 mb-4">Coming soon</p>
                  <Button disabled className="bg-gray-200 text-gray-500">
                    Connect Instagram
                  </Button>
                </div>
              </div>
            </div>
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
