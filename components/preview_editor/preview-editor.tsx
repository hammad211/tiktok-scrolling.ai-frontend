"use client"
import { Button } from "@/components/ui/button"
import { ImageIcon, Type, Trash } from "lucide-react"

interface PreviewEditorProps {
  onContentChange?: (content: string) => void
}

export function PreviewEditor({ onContentChange }: PreviewEditorProps) {
  // Sample images from the screenshot
  const sampleImages = [
    {
      id: 1,
      src: "/placeholder.svg?height=240&width=176&text=Cafe",
      alt: "Cafe with city view",
      caption: "5 E-commerce Secrets Most People Miss",
    },
    {
      id: 2,
      src: "/placeholder.svg?height=240&width=176&text=Interior",
      alt: "Modern interior space",
      caption: "1. Stop chasing new trends when last year's trends are still making millions",
    },
    {
      id: 3,
      src: "/placeholder.svg?height=240&width=176&text=Beach",
      alt: "Beach scene",
      caption: "2. The new trend which...",
    },
  ]

  return (
    <div className="h-full flex flex-col rounded-lg bg-gray-50 overflow-hidden">
      <div className="p-3">
        <h2 className="text-center text-gray-600">Preview Editor</h2>
      </div>

      <div className="flex-1 flex flex-col justify-between p-4">
        {/* Preview content area with sample images */}
        <div className="flex-1 flex items-end justify-center">
          
        </div>

        {/* Controls */}
        <div className="flex justify-center gap-2 mt-4">
          <Button size="sm" variant="outline" className="rounded-full w-8 h-8 p-0">
            <ImageIcon size={16} />
          </Button>
          <Button size="sm" variant="outline" className="rounded-full w-8 h-8 p-0">
            <Type size={16} />
          </Button>
          <Button size="sm" variant="outline" className="rounded-full w-8 h-8 p-0">
            <span className="text-xs">4s</span>
          </Button>
          <Button size="sm" variant="outline" className="rounded-full w-8 h-8 p-0">
            <span className="text-xs">4:5</span>
          </Button>
          <Button size="sm" variant="outline" className="rounded-full w-8 h-8 p-0">
            <Trash size={16} />
          </Button>
        </div>

        {/* Thumbnails */}
        <div className="mt-4 flex gap-2 overflow-x-auto py-2 justify-center">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="w-10 h-10 rounded overflow-hidden">
              <img
                src={`/placeholder.svg?height=40&width=40&text=${i}`}
                alt={`Thumbnail ${i}`}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
          <Button size="sm" variant="outline" className="w-10 h-10 flex-shrink-0 rounded">
            +
          </Button>
        </div>

        {/* Bottom controls */}
        <div className="mt-4 flex gap-2">
          <Button variant="outline" className="gap-2 bg-white">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 18V5l12 13V5" />
            </svg>
            Sound
          </Button>
          <Button className="flex-1 bg-red-500 hover:bg-red-600 text-white">Create</Button>
        </div>
      </div>
    </div>
  )
}
