"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Plus, Zap, Pencil, Trash, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface Product {
  id: number
  name: string
  description: string
}

interface Hook {
  id: number
  text: string
  selected?: boolean
}

export default function HooksManager() {
  const [open, setOpen] = useState(false)
  const [editHookOpen, setEditHookOpen] = useState(false)
  const [currentHook, setCurrentHook] = useState<Hook | null>(null)
  const [editHookText, setEditHookText] = useState("")
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [products, setProducts] = useState<Product[]>([])
  const [selectedProductId, setSelectedProductId] = useState<string>("")
  const [hooks, setHooks] = useState<Hook[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingHooks, setIsLoadingHooks] = useState(false)
  const [isAllSelected, setIsAllSelected] = useState(false)
  const [isDeletingHooks, setIsDeletingHooks] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false);

  // Get JWT token and user from localStorage
  // Using useEffect to avoid hydration errors with localStorage
  const [jwtToken, setJwtToken] = useState("")
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    setJwtToken(localStorage.getItem("jwtToken") || "")
    setUser(JSON.parse(localStorage.getItem("user") || "{}"))
  }, [])

  const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL

  // Fetch user products on component mount
  useEffect(() => {
    if (jwtToken && user?.user?.email) {
      fetchUserProducts()
    }
  }, [jwtToken, user])

  // Fetch hooks when a product is selected
  useEffect(() => {
    if (selectedProductId) {
      fetchProductHooks(selectedProductId)
    }
  }, [selectedProductId])

  // Check if all hooks are selected
  useEffect(() => {
    if (hooks.length > 0) {
      const allSelected = hooks.every((hook) => hook.selected)
      setIsAllSelected(allSelected)
    } else {
      setIsAllSelected(false)
    }
  }, [hooks])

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

        // Set the first product as selected if available
        if (data.products.length > 0) {
          setSelectedProductId(data.products[0].id.toString())
        }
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

  const fetchProductHooks = async (productId: string) => {
    setIsLoadingHooks(true)
    try {
      const response = await fetch(`${baseUrl}/products/hooks/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          email: user?.user?.email,
          product_id: productId,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        // Initialize hooks with selected property set to false
        const hooksWithSelection = (data.hooks || []).map((hook: Hook) => ({
          ...hook,
          selected: false,
        }))
        setHooks(hooksWithSelection)
      } else {
        const data = await response.json()
        console.error("Failed to fetch hooks:", data.error)
      }
    } catch (error) {
      console.error("Error fetching hooks:", error)
    } finally {
      setIsLoadingHooks(false)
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

  const handleProductChange = (value: string) => {
    setSelectedProductId(value)
  }

  const handleEditHook = (hook: Hook) => {
    setCurrentHook(hook)
    setEditHookText(hook.text)
    setEditHookOpen(true)
  }

  const handleSaveHook = async () => {
    if (!currentHook || !editHookText.trim()) return

    setIsLoading(true)

    try {
      const response = await fetch(`${baseUrl}/products/hooks/edit/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          email: user?.user?.email,
          hook_id: currentHook.id,
          text: editHookText,
        }),
      })

      if (response.ok) {
        // Update the hook in the local state
        setHooks(hooks.map((h) => (h.id === currentHook.id ? { ...h, text: editHookText, selected: h.selected } : h)))
        setEditHookOpen(false)
      } else {
        const data = await response.json()
        alert(data.error || "Failed to update hook")
        console.error("Failed to update hook:", data.error)
      }
    } catch (error) {
      console.error("Error updating hook:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const toggleSelectAll = () => {
    const newSelectedState = !isAllSelected
    setIsAllSelected(newSelectedState)
    setHooks(hooks.map((hook) => ({ ...hook, selected: newSelectedState })))
  }

  const toggleHookSelection = (hookId: number) => {
    setHooks(hooks.map((hook) => (hook.id === hookId ? { ...hook, selected: !hook.selected } : hook)))
  }

  const deleteSelectedHooks = async () => {
    const selectedHooks = hooks.filter((hook) => hook.selected)
    if (selectedHooks.length === 0) return

    setIsDeletingHooks(true)

    try {
      // Delete hooks one by one
      for (const hook of selectedHooks) {
        await fetch(`${baseUrl}/products/hooks/delete/${hook.id}/`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${jwtToken}`,
          },
          body: JSON.stringify({
            email: user?.user?.email
          }),
        })
      }

      // Refresh hooks list after deletion
      fetchProductHooks(selectedProductId)
    } catch (error) {
      console.error("Error deleting hooks:", error)
      alert("Failed to delete one or more hooks")
    } finally {
      setIsDeletingHooks(false)
    }
  }

  const generateHooks = async () => {
    setIsGenerating(true); 
    try {
        await fetch(`${baseUrl}/generate-hooks/`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${jwtToken}`,
          },
          body: JSON.stringify({
            email: user?.user?.email,
            product_id: selectedProductId
          }),
        })

      fetchProductHooks(selectedProductId)
    } catch (error) {
      console.error("Error generating hooks:", error)
      alert("Failed to generate one or more hooks")
    }finally {
      setIsGenerating(false); 
    }
  }

  const hasSelectedHooks = hooks.some((hook) => hook.selected)

  return (
    <div className="container mx-auto py-6 max-w-6xl">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-2">
          <h1 className="text-3xl font-bold">Hooks Manager</h1>

          {products.length > 0 && (
            <>
              <Select value={selectedProductId} onValueChange={handleProductChange}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Select product" />
                </SelectTrigger>
                <SelectContent>
                  {products.map((product) => (
                    <SelectItem key={product.id} value={product.id.toString()}>
                      {product.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button
                variant="ghost"
                size="icon"
                className="square-full bg-blue-500 text-white"
                onClick={() => setOpen(true)}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </>
          )}
        </div>

        <div className="flex items-center gap-4">
          {hasSelectedHooks && (
            <Button
              variant="destructive"
              size="sm"
              className="gap-2"
              onClick={deleteSelectedHooks}
              disabled={isDeletingHooks}
            >
              <Trash className="h-4 w-4" />
              Delete Selected
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={toggleSelectAll}>
            {isAllSelected ? "Deselect all" : "Select all"}
          </Button>
          <Button size="sm" className="gap-2 bg-zinc-800" onClick={generateHooks} disabled={isGenerating}>
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Zap className="h-4 w-4" />
                Generate New Hooks
              </>
            )}
          </Button>

        </div>
      </div>

      {products.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <h2 className="text-2xl font-semibold mb-2">Oops! You need to add a product</h2>
          <p className="text-muted-foreground mb-8">You need to add a product to generate viral hooks</p>
          <Button variant="outline" className="gap-2 px-4 py-6 text-base" onClick={() => setOpen(true)}>
            <Plus className="h-5 w-5" />
            Add new product
          </Button>
        </div>
      ) : hooks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <h2 className="text-2xl font-semibold mb-2">No hooks found for this product</h2>
          <p className="text-muted-foreground mb-8">Generate hooks for your product to see them here</p>
        </div>
      ) : (
        <div className="">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">Select</TableHead>
                <TableHead>Hook</TableHead>
                <TableHead className="w-24 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {hooks.map((hook) => (
                <TableRow key={hook.id}>
                  <TableCell>
                    <Checkbox checked={hook.selected} onCheckedChange={() => toggleHookSelection(hook.id)} />
                  </TableCell>
                  <TableCell>{hook.text}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => handleEditHook(hook)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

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
      <Dialog open={editHookOpen} onOpenChange={setEditHookOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Hook</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Textarea
              value={editHookText}
              onChange={(e) => setEditHookText(e.target.value)}
              className="min-h-[100px]"
              required
            />
            <div className="flex justify-end gap-2 mt-4">
              <Button type="button" variant="secondary" onClick={() => setEditHookOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSaveHook} disabled={isLoading}>
                {isLoading ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
