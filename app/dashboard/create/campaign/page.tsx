"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Video, ImageIcon, Plus, Check, Loader2 } from "lucide-react"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

interface Product {
  id: string
  name: string
  description: string
}

export default function CreateCampaignPage() {
  const router = useRouter()
  const jwtToken = localStorage.getItem("jwtToken")
  const user = localStorage.getItem("user")
  const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL
  const [step, setStep] = useState<"format" | "products">("format")
  const [selectedFormat, setSelectedFormat] = useState<"UGC" | "Slideshow">("UGC")
  const [isLoading, setIsLoading] = useState(false)
  const [products, setProducts] = useState<Product[]>([])
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isAddProductDialogOpen, setIsAddProductDialogOpen] = useState(false)
  const [newProduct, setNewProduct] = useState({ name: "", description: "" })
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [open, setOpen] = useState(false)

  // Fetch products when moving to the products step
  useEffect(() => {
    if (step === "products" && products.length === 0) {
      fetchProducts()
    }
  }, [step])

  const fetchProducts = async () => {
    const tokenuser = JSON.parse(user)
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
      if (data.length > 0) {
        setSelectedProduct(data[0].id)
      }
    } catch (err) {
      console.error(err)
      setError("Error loading products. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleBack = () => {
    if (step === "products") {
      setStep("format")
    } else {
      router.back()
    }
  }

  const handleContinue = () => {
    if (step === "format") {
      setStep("products")
    } else {
      // In a real app, you would submit the campaign with the selected product
      router.push("/campaigns")
    }
  }

  const handleAddProduct = async () => {
    //if (!newProduct.name.trim()) return
    const tokenuser = JSON.parse(user)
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
            setOpen(false)
          } else {
            const data = await response.json()
            alert(data.error || "Failed to create product")
            console.error("Failed to create product:", data.error)
          }

      const createdProduct = await response.json()
      setProducts([...products, createdProduct])
      setSelectedProduct(createdProduct.id)
      setNewProduct({ name: "", description: "" })
      setIsAddProductDialogOpen(false)
    } catch (err) {
      console.error(err)
      setError("Error creating product. Please try again.")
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
          <RadioGroup value={selectedProduct || ""} onValueChange={setSelectedProduct} className="space-y-3">
            {products.map((product) => (
              <div
                key={product.id}
                className="flex items-center space-x-2 rounded-md border p-4 bg-background hover:bg-accent/50 cursor-pointer"
                onClick={() => setSelectedProduct(product.id)}
              >
                <RadioGroupItem value={product.id} id={product.id} className="mt-0" />
                <div className="flex-1 ml-2">
                  <Label htmlFor={product.id} className="font-medium cursor-pointer">
                    {product.name}
                  </Label>
                  <p className="text-sm text-muted-foreground truncate">{product.description}</p>
                </div>
                {selectedProduct === product.id && <Check className="h-5 w-5 text-primary" />}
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
          </RadioGroup>
        )}
      </div>
    </>
  )

  return (
    <div className="w-full max-w-full flex flex-col items-center justify-center p-6 bg-gray-50">
      <div className="w-full max-w-3xl flex flex-col items-center">
        {step === "format" ? renderFormatStep() : renderProductsStep()}

        <div className="flex gap-4">
          <Button variant="outline" className="px-8 rounded-full" onClick={handleBack}>
            Back
          </Button>
          <Button
            className="px-8 rounded-full bg-red-600 hover:bg-red-700 text-white"
            onClick={handleContinue}
            disabled={isLoading || (step === "products" && !selectedProduct)}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Fetching info
              </>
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
