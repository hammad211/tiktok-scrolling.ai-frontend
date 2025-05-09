"use client"
import { useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { PreviewEditor } from "@/components/preview_editor/preview-editor"

export default function SlideshowPage() {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL

  const handleGenerate = async () => {
    const email = JSON.parse(localStorage.getItem("user") || "{}").user?.email
    const prompt = textareaRef.current?.value.trim()

    if (!email || !prompt) {
      alert("Missing email or prompt.")
      return
    }

    const payload = {
      email,
      prompt,
      style: "realistic",
      aspect_ratio: "1:1",
    }

    setIsLoading(true)
    try {
      const jwtToken = localStorage.getItem("jwtToken") || "{}";
      const res = await fetch(`${baseUrl}/generate-image/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${jwtToken}`
        },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      console.log("Response:", data)
      if (data.image_url) {
        setImageUrl(data.image_url)
      }
    } catch (error) {
      console.error("Error generating image:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex w-full min-h-screen bg-white">
      <div className="flex flex-1">
        <div className="w-1/2 flex flex-col">
          <div className="flex w-full border-b">
            <div className="w-1/2 text-center py-3 font-medium bg-white border-b-2 border-black">Create</div>
            <div className="w-1/2 text-center py-3 text-gray-500 bg-gray-100">Drafts</div>
          </div>

          <div className="p-4 overflow-auto flex-1">
            <div className="mb-6">
              <h2 className="text-sm font-medium mb-2">1. Prompt / Product Context</h2>
              <div className="border rounded-md overflow-hidden">
                <div className="bg-white p-2 border-b flex justify-between items-center">
                  <span>SearchTheTrend.com</span>
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </div>
                <textarea
                  ref={textareaRef}
                  className="w-full p-3 h-24 text-sm"
                  placeholder="Add any additional context for generation..."
                />
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              {/* <Button variant="outline" className="gap-2">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" />
                </svg>
                Edit
              </Button> */}

              <Button
                className="flex-1 bg-red-500 hover:bg-red-600 text-white gap-2"
                onClick={handleGenerate}
                disabled={isLoading}
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10Z" />
                  <path d="m15 9-6 6" />
                  <path d="m9 9 6 6" />
                </svg>
                {isLoading ? "Generating..." : "Generate"}
              </Button>
            </div>

            <div className="mt-4 text-xs text-center text-gray-500">Running this cost 0 credits</div>
          </div>
        </div>

        <div className="w-1/2 p-4 border-l">
          <PreviewEditor imageUrl={imageUrl} />
        </div>
      </div>
    </div>
  )
}
