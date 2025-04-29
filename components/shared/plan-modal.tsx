"use client"

import { X, Check } from 'lucide-react'
import { useState } from "react"

interface PlanModalProps {
  isOpen: boolean
  onClose: () => void
}

export function PlanModal({ isOpen, onClose }: PlanModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-[#f8f8f6] w-full max-w-4xl rounded-lg shadow-xl relative max-h-[90vh] overflow-y-auto">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
        >
          <X size={20} />
        </button>
        
        <div className="p-8">
          <h2 className="text-2xl font-semibold text-center mb-8">Start here and scale up</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Starter Plan */}
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h3 className="text-lg font-medium mb-2">Starter</h3>
              <div className="flex items-baseline mb-4">
                <span className="text-3xl font-bold">$19</span>
                <span className="text-gray-500 ml-1">per month</span>
              </div>
              
              <button className="w-full bg-[#ff5533] text-white py-2 rounded-md font-medium mb-6">
                Upgrade
              </button>
              
              <div className="space-y-3">
                <Feature text="Generate 10 videos per month" />
                <Feature text="All 200+ UGC avatars included" />
                <Feature text="Unlimited viral hooks" />
                <Feature text="Create your own AI avatars (25 images, 5 videos)" />
                <Feature text="Basic avatar customization" />
              </div>
            </div>
            
            {/* Growth Plan */}
            <div className="bg-white p-6 rounded-lg border border-blue-200 relative">
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <span className="bg-blue-500 text-white text-xs px-3 py-1 rounded-full">
                  Most Popular
                </span>
              </div>
              
              <h3 className="text-lg font-medium mb-2">Growth</h3>
              <div className="flex items-baseline mb-4">
                <span className="text-3xl font-bold">$49</span>
                <span className="text-gray-500 ml-1">per month</span>
              </div>
              
              <button className="w-full bg-black text-white py-2 rounded-md font-medium mb-6">
                Upgrade
              </button>
              
              <div className="space-y-3">
                <Feature text="Everything in Starter, plus..." />
                <Feature text="Generate 50 videos per month" />
                <Feature text="AI slideshow generator access" />
                <Feature text="Create your own AI avatars (100 images, 25 videos)" />
                <Feature text="Publish directly to TikTok" />
                <Feature text="Schedule and automate videos" />
              </div>
            </div>
            
            {/* Scale Plan */}
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h3 className="text-lg font-medium mb-2">Scale</h3>
              <div className="flex items-baseline mb-4">
                <span className="text-3xl font-bold">$95</span>
                <span className="text-gray-500 ml-1">per month</span>
              </div>
              
              <button className="w-full bg-[#ff9f8d] text-white py-2 rounded-md font-medium mb-6">
                Current Plan
              </button>
              
              <div className="space-y-3">
                <Feature text="Everything in Growth, plus..." />
                <Feature text="Generate 150 videos per month" />
                <Feature text="Advanced AI avatar customization" />
                <Feature text="Create your own AI avatars (200 images, 50 videos)" />
                <Feature text="Priority support" />
                <Feature text="Advanced analytics" />
              </div>
            </div>
          </div>
          
          {/* Unlimited Plan */}
          <div className="mt-8 bg-[#f8f8f6] p-6 rounded-lg border border-gray-200 flex justify-between items-center">
            <div>
              <h3 className="text-lg font-medium">Unlimited Plan</h3>
              <p className="text-gray-600">Unlimited videos, unlimited AI avatars, and priority support.</p>
            </div>
            <button className="bg-black text-white px-4 py-2 rounded-md">
              Contact Sales
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function Feature({ text }: { text: string }) {
  return (
    <div className="flex items-start">
      <Check size={16} className="text-gray-500 mt-0.5 mr-2 shrink-0" />
      <span className="text-sm text-gray-700">{text}</span>
    </div>
  )
}
