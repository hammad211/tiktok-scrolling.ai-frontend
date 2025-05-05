"use client"
import { Button } from "@/components/ui/button"
import { PreviewEditor } from "@/components/preview_editor/preview-editor"

export default function SlideshowPage() {
  return (
    <div className="flex w-full min-h-screen bg-white">
      {/* Main content area */}
      <div className="flex flex-1">
        {/* Left form section */}
        <div className="w-1/2 flex flex-col">
          {/* Tabs at the top of left section only */}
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
                  className="w-full p-3 h-24 text-sm"
                  placeholder="Add any additional context for generation..."
                />
              </div>
            </div>

            <div className="mb-6">
              <h2 className="text-sm font-medium mb-2">2. Slideshow Type</h2>

              {/* Educational Listicle */}
              <div className="flex items-center p-3 bg-purple-50 rounded-md mb-2">
                <div className="flex-shrink-0 mr-3 text-purple-500">
                  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect width="18" height="18" x="3" y="3" rx="2" />
                    <line x1="8" x2="16" y1="10" y2="10" />
                    <line x1="8" x2="16" y1="14" y2="14" />
                    <line x1="8" x2="12" y1="18" y2="18" />
                  </svg>
                </div>
                <div className="flex-1">
                  <div className="font-medium">Educational Listicle</div>
                  <div className="text-xs text-gray-500">4-5 slides</div>
                </div>
                <div className="flex-shrink-0">
                  <div className="w-5 h-5 rounded-full border-2 border-blue-500 flex items-center justify-center">
                    <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                  </div>
                </div>
              </div>

              {/* Personal Relatable */}
              <div className="flex items-center p-3 bg-purple-50 rounded-md mb-2">
                <div className="flex-shrink-0 mr-3 text-purple-500">
                  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </div>
                <div className="flex-1">
                  <div className="font-medium">Personal Relatable</div>
                  <div className="text-xs text-gray-500">1-2 slides</div>
                </div>
                <div className="flex-shrink-0">
                  <div className="w-5 h-5 rounded-full border-2 border-gray-300"></div>
                </div>
              </div>

              {/* Poetic/Emotional */}
              <div className="flex items-center p-3 bg-green-50 rounded-md mb-2">
                <div className="flex-shrink-0 mr-3 text-green-500">
                  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </div>
                <div className="flex-1">
                  <div className="font-medium">Poetic/Emotional</div>
                  <div className="text-xs text-gray-500">2-3 slides</div>
                </div>
                <div className="flex-shrink-0">
                  <div className="w-5 h-5 rounded-full border-2 border-gray-300"></div>
                </div>
              </div>

              {/* AI Narrative */}
              <div className="flex items-center p-3 bg-blue-50 rounded-md mb-2">
                <div className="flex-shrink-0 mr-3 text-blue-500">
                  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5" />
                  </svg>
                </div>
                <div className="flex-1">
                  <div className="font-medium">AI Narrative</div>
                  <div className="text-xs text-gray-500">5 slides</div>
                </div>
                <div className="flex-shrink-0">
                  <div className="w-5 h-5 rounded-full border-2 border-gray-300"></div>
                </div>
                <div className="ml-2 text-xs text-gray-400">Coming soon</div>
              </div>

              {/* Text Wall */}
              <div className="flex items-center p-3 bg-yellow-50 rounded-md mb-2">
                <div className="flex-shrink-0 mr-3 text-yellow-500">
                  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect width="18" height="18" x="3" y="3" rx="2" />
                    <line x1="8" x2="16" y1="10" y2="10" />
                    <line x1="8" x2="16" y1="14" y2="14" />
                    <line x1="8" x2="12" y1="18" y2="18" />
                  </svg>
                </div>
                <div className="flex-1">
                  <div className="font-medium">Text Wall</div>
                  <div className="text-xs text-gray-500">1 slide</div>
                </div>
                <div className="flex-shrink-0">
                  <div className="w-5 h-5 rounded-full border-2 border-gray-300"></div>
                </div>
                <div className="ml-2 text-xs text-gray-400">Coming soon</div>
              </div>

              {/* Hook + Demo */}
              <div className="flex items-center p-3 bg-pink-50 rounded-md mb-2">
                <div className="flex-shrink-0 mr-3 text-pink-500">
                  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect width="18" height="14" x="3" y="5" rx="2" />
                    <path d="M12 3v4" />
                    <path d="M12 17v4" />
                  </svg>
                </div>
                <div className="flex-1">
                  <div className="font-medium">Hook + Demo</div>
                  <div className="text-xs text-gray-500">2 slides</div>
                </div>
                <div className="flex-shrink-0">
                  <div className="w-5 h-5 rounded-full border-2 border-gray-300"></div>
                </div>
                <div className="ml-2 text-xs text-gray-400">Coming soon</div>
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              <Button variant="outline" className="gap-2">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" />
                </svg>
                Edit
              </Button>
              <Button className="flex-1 bg-red-500 hover:bg-red-600 text-white gap-2">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10Z" />
                  <path d="m15 9-6 6" />
                  <path d="m9 9 6 6" />
                </svg>
                Generate
              </Button>
            </div>

            <div className="mt-4 text-xs text-center text-gray-500">Running this cost 0 credits</div>
          </div>
        </div>

        {/* Right preview editor */}
        <div className="w-1/2 p-4 border-l">
          <PreviewEditor />
        </div>
      </div>
    </div>
  )
}
