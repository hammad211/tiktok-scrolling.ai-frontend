"use client"

import { useState, useEffect } from "react"
import { ChevronLeft, ChevronRight, Plus, X } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import Image from "next/image"

export default function UGCAdCreator() {
  const [hookText, setHookText] = useState(
    "Imagine seeing what was trending a year ago, and what people are still advertising today?"
  )
  const [selectedAvatar, setSelectedAvatar] = useState(0)
  const [selectedDemo, setSelectedDemo] = useState(1)
  const [currentHookIndex, setCurrentHookIndex] = useState(0)

  // Sample 10 hooks
  const hooks = [
    "Imagine seeing what was trending a year ago, and what people are still advertising today?",
    "What if you could predict next year's hottest trends?",
    "Discover the secret behind successful ad campaigns from the past year.",
    "How did some of the biggest brands capture the audience’s attention last year?",
    "Ever wondered what ads made the biggest impact in 2023?",
    "Learn from past campaigns that changed the game forever.",
    "Get ahead of the curve with insights from last year's top ads.",
    "What made last year's ads so memorable? Let’s find out.",
    "Unlock the power of old trends to create fresh ad strategies.",
    "The past holds the key to creating tomorrow's most powerful ads."
  ]

  // Generate placeholder avatars (6 rows of 7 avatars)
  const avatars = Array.from({ length: 40 }, (_, i) => `/placeholder.svg?height=20&width=20`)

  // Handle click to navigate to the next hook
  const goToNextHook = () => {
    setCurrentHookIndex((prevIndex) => (prevIndex + 1) % hooks.length)
  }

  const goToPreviousHook = () => {
    setCurrentHookIndex((prevIndex) => (prevIndex - 1 + hooks.length) % hooks.length)
  }

  // Update the hook text when the index changes
  useEffect(() => {
    setHookText(hooks[currentHookIndex])
  }, [currentHookIndex])

  return (
    <div className="w-full p-4">
      <h1 className="text-2xl font-semibold text-gray-800 mb-4">Create UGC ads</h1>

      <Card className="bg-gray-50 border-gray-200">
        <CardContent className="p-6 flex flex-col lg:flex-row gap-6">
          <div className="w-full lg:w-7/12 space-y-6">
            {/* Hook Section */}
            <div className="space-y-2">
              <div className="flex items-center">
                <span className="font-medium text-gray-800">1. Hook</span>
                <span className="ml-auto text-gray-500 text-sm">{currentHookIndex + 1}/10</span>
              </div>

              <div className="relative bg-white rounded-full p-6 shadow-sm">
                <div className="absolute left-4 top-1/2 -translate-y-1/2">
                  <button onClick={goToPreviousHook}>
                    <ChevronLeft className="h-5 w-5 text-gray-400" />
                  </button>
                </div>

                {/* Editable hook text */}
                <input
                  type="text"
                  value={hookText}
                  onChange={(e) => setHookText(e.target.value)}
                  className="text-center px-8 text-gray-800 bg-transparent w-full focus:outline-none"
                />

                <div className="absolute right-4 top-1/2 -translate-y-1/2">
                  <button onClick={goToNextHook}>
                    <ChevronRight className="h-5 w-5 text-gray-400" />
                  </button>
                </div>
              </div>
            </div>

            {/* Avatar Section */}
            <div className="space-y-2">
              <div className="flex items-center">
                <span className="font-medium text-blue-500">2. AI avatar</span>
              </div>

              <Tabs defaultValue="default">
                <div className="flex items-center justify-between mb-2">
                  <TabsList className="bg-transparent h-auto p-0 space-x-4">
                    <TabsTrigger
                      value="default"
                      className="px-0 data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:text-gray-900 text-gray-500"
                    >
                      Default
                    </TabsTrigger>
                    <TabsTrigger
                      value="my-ugc"
                      className="px-0 data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:text-gray-900 text-gray-500"
                    >
                      My UGC
                    </TabsTrigger>
                    <TabsTrigger
                      value="uploads"
                      className="px-0 data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:text-gray-900 text-gray-500"
                    >
                      Uploads
                    </TabsTrigger>
                  </TabsList>

                  <div className="flex items-center gap-2 text-gray-500">
                    <ChevronLeft className="h-5 w-5" />
                    <span className="text-sm">1/7</span>
                    <ChevronRight className="h-5 w-5" />
                  </div>
                </div>

                <TabsContent value="default" className="mt-0">
                  <div className="grid grid-cols-10 gap-2 h-[400px] overflow-y-auto pt-2 pl-2">
                    {avatars.map((avatar, index) => (
                      <button
                        key={index}
                        className={`rounded-lg overflow-hidden ${selectedAvatar === index ? "ring-2 ring-blue-500" : ""}`}
                        onClick={() => setSelectedAvatar(index)}
                      >
                        <Image
                          src={avatar || "/placeholder.svg"}
                          alt={`Avatar ${index + 1}`}
                          width={20} 
                          height={20} 
                          className="w-full h-full object-cover aspect-square"
                        />
                      </button>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="my-ugc" className="mt-0">
                  <div className="h-[400px] flex items-center justify-center text-gray-500">
                    Your UGC avatars will appear here
                  </div>
                </TabsContent>

                <TabsContent value="uploads" className="mt-0">
                  <div className="h-[400px] flex items-center justify-center text-gray-500">
                    Your uploaded avatars will appear here
                  </div>
                </TabsContent>
              </Tabs>
            </div>

            {/* Demos Section */}
            <div className="space-y-2">
              <div className="flex items-center">
                <span className="font-medium text-gray-800">3. Demos</span>
              </div>

              <div className="flex gap-2 overflow-x-auto pb-2 pt-2">
                <button
                  className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center"
                  onClick={() => setSelectedDemo(0)}
                >
                  <X className="h-4 w-4 text-gray-500" />
                  <span className="text-xs text-gray-500 mt-1 block">None</span>
                </button>

                {[1, 2, 3, 4, 5, 6].map((demo) => (
                  <button
                    key={demo}
                    className={`w-16 h-16 bg-gray-300 rounded-lg ${selectedDemo === demo ? "ring-2 ring-blue-500" : ""}`}
                    onClick={() => setSelectedDemo(demo)}
                  >
                    {demo === 1 && (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="text-white text-xs">···</span>
                      </div>
                    )}
                  </button>
                ))}

                <button className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                  <Plus className="h-4 w-4 text-gray-500" />
                </button>
              </div>
            </div>
          </div>

          {/* Preview Section */}
          <div className="w-full lg:w-5/12 flex flex-col gap-4">
            <div className="relative bg-gray-200 rounded-lg overflow-hidden h-[700px]">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-[350px] h-[700px] bg-gray-800 relative overflow-hidden">
                  <Image
                    src="/placeholder.svg?height=510&width=270"
                    alt="Preview"
                    width={270}
                    height={510}
                    className="w-full h-full object-cover"
                  />

                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center text-white p-4 max-w-[320px]">
                      <p>{hookText}</p>
                    </div>
                  </div>

                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                    <div className="w-8 h-8 bg-white/80 rounded-md flex items-center justify-center">
                      <span className="text-xs">🔊</span>
                    </div>
                    <div className="w-8 h-8 bg-white/80 rounded-md flex items-center justify-center">
                      <span className="text-xs">≡</span>
                    </div>
                    <div className="w-8 h-8 bg-white/80 rounded-md flex items-center justify-center">
                      <span className="text-xs">👤</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <Button className="bg-orange-500 hover:bg-orange-600 text-white py-2 rounded-md w-full">Create</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
