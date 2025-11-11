"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Play,
  Power,
  Check,
  X,
  Video,
  ImageIcon,
  User,
  Zap,
  Clock,
  Repeat,
} from "lucide-react";
import LoginButton from "@/components/google-auth/loginButton";

export default function Home() {
  const [isBlack, setIsBlack] = useState(false);
  const [email, setEmail] = useState("");
  useEffect(() => {
    const interval = setInterval(() => {
      setIsBlack((prev) => !prev);
    }, 1500);
    return () => clearInterval(interval);
  }, []);
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="container mx-auto px-4 py-6 flex justify-between items-center">
        <div className="rounded-md mt-2">
          <img
            src="/logo.png"
            alt="ScrollerAI Logo"
            width={200}
            height={70}
          />
        </div>
        <nav className="flex gap-6">
          <Link href="#product" className="text-gray-700 hover:text-black">
            Product
          </Link>
          <Link href="#pricing" className="text-gray-700 hover:text-black">
            Pricing
          </Link>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold max-w-4xl mx-auto leading-tight">
          Automate TikToks that drive traffic to your website
        </h1>
        <p className="mt-6 text-xl text-gray-600 max-w-2xl mx-auto">
          it&apos;s like a gen z marketing team, but way cheaper
        </p>
        {/* Magic Link Box */}
        <div className="mt-10 flex flex-col items-center">
          <div className="rounded-3xl p-[16px] border border-black/20 bg-white">
            <div className="bg-white text-black rounded-2xl p-6 w-[350px] flex flex-col items-center space-y-4">
              <input
              type="email"
              placeholder="Type your email..."
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-[304px] px-4 py-3 rounded-xl border border-black/20 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 focus:outline-none placeholder-gray-500 text-black transition"
            />


              <LoginButton
                type={email}
                email={email}
                setEmail={setEmail}
                label="Start Creating →"
                className={`w-[304px] py-3 font-semibold rounded-xl hover:opacity-90 transition border border-black/20 ${
                  isBlack
                    ? "bg-black text-white"
                    : "bg-gradient-to-r from-orange-400 to-pink-500 text-black"
                }`}

              />

              <div className="flex items-center w-full">
                <div className="flex-1 h-px bg-gray-400" />
                <span className="mx-2 text-xs text-gray-500">or</span>
                <div className="flex-1 h-px bg-gray-400" />
              </div>

              <LoginButton
                type={"gmaillogin"}
                setEmail={setEmail}
                className="w-[304px] bg-white text-black border border-black/20 py-2 rounded-xl flex items-center justify-center space-x-2 font-medium hover:bg-gray-50 transition"
              />

              {/* Subtext */}
              <p className="text-[11px] text-gray-500 text-center">
                If you already have an account, we&apos;ll log you in
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex gap-4 justify-center">
          <Link
            href="#demo"
            className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-800 px-6 py-3 rounded-full font-medium"
          >
            <Play size={20} />
            Demo
          </Link>
        </div>
      </section>


      {/* TikTok Videos Showcase */}
      <section className="container mx-auto px-4 py-16 flex justify-center">
        <div className="flex flex-wrap md:flex-nowrap gap-2 justify-center">
          <div className="relative w-48 h-96 bg-gray-200 rounded-3xl overflow-hidden border border-gray-300 shadow-md">
            <div className="absolute inset-0 bg-black/10"></div>
            <video className="w-full h-full object-cover" controls>
              <source src="/videos/video.mp4" type="video/mp4" />
              Your browser does not support the video tag. 
              <a href="/videos/video.mp4" download>Download the video</a>
            </video>
          </div>
          <div className="relative w-48 h-96 bg-gray-200 rounded-3xl overflow-hidden border border-gray-300 shadow-md">
            <div className="absolute inset-0 bg-black/10"></div>
            <video className="w-full h-full object-cover" controls>
              <source src="/videos/video2.mp4" type="video/mp4" />
              Your browser does not support the video tag. 
              <a href="/videos/video2.mp4" download>Download the video</a>
            </video>
          </div>
          <div className="relative w-48 h-96 bg-gray-200 rounded-3xl overflow-hidden border border-gray-300 shadow-md">
            <div className="absolute inset-0 bg-black/10"></div>
            <video className="w-full h-full object-cover" controls>
              <source src="/videos/video3.mp4" type="video/mp4" />
              Your browser does not support the video tag. 
              <a href="/videos/video3.mp4" download>Download the video</a>
            </video>
          </div>
          <div className="relative w-48 h-96 bg-gray-200 rounded-3xl overflow-hidden border border-gray-300 shadow-md">
            <div className="absolute inset-0 bg-black/10"></div>
            <video className="w-full h-full object-cover" controls>
              <source src="/videos/video.mp4" type="video/mp4" />
              Your browser does not support the video tag.
              <a href="/videos/video.mp4" download>
                Download the video
              </a>
            </video>
          </div>
          <div className="relative w-48 h-96 bg-gray-200 rounded-3xl overflow-hidden border border-gray-300 shadow-md">
            <div className="absolute inset-0 bg-black/10"></div>
            <video className="w-full h-full object-cover" controls>
              <source src="/videos/video2.mp4" type="video/mp4" />
              Your browser does not support the video tag.
              <a href="/videos/video2.mp4" download>
                Download the video
              </a>
            </video>
          </div>
        </div>
      </section>

      {/* Alternatives Section */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-4xl font-bold text-center mb-16">
          Alternatives are expensive.
        </h2>
        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {/* UGC Agencies */}
          <div className="border border-red-200 bg-red-50 rounded-xl p-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-xl">UGC Agencies</h3>
              <span className="text-red-500 text-2xl">✕</span>
            </div>
            <p className="text-gray-700">Expensive. $60-120 per video.</p>
          </div>

          {/* DIY */}
          <div className="border border-red-200 bg-red-50 rounded-xl p-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-xl">Doing it yourself</h3>
              <span className="text-red-500 text-2xl">✕</span>
            </div>
            <p className="text-gray-700">
              Time-consuming. Ideation, planning, iteration.
            </p>
          </div>

          {/* ScrollerAI */}
          <div className="border border-green-200 bg-green-50 rounded-xl p-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-xl">Scrolling.ai</h3>
              <span className="text-green-500 text-2xl">✓</span>
            </div>
            <p className="text-gray-700">
              Automatically creating & publishing content.
            </p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-4xl font-bold text-center mb-16">Features</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {/* Feature 1 */}
          <div className="bg-white rounded-xl p-6 shadow-sm border">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
              <Video className="text-blue-600" size={20} />
            </div>
            <h3 className="font-bold text-lg mb-2">
              Create &quot;hook + demo&quot; videos
            </h3>
            <p className="text-gray-600 text-sm">
              Create & publish UGC videos promoting your product demo
            </p>
          </div>

          {/* Feature 2 */}
          <div className="bg-white rounded-xl p-6 shadow-sm border">
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mb-4">
              <ImageIcon className="text-green-600" size={20} />
            </div>
            <h3 className="font-bold text-lg mb-2">Create slideshow videos</h3>
            <p className="text-gray-600 text-sm">
              Create & publish AI image slideshows to TikTok
            </p>
          </div>

          {/* Feature 3 */}
          <div className="bg-white rounded-xl p-6 shadow-sm border">
            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
              <User className="text-purple-600" size={20} />
            </div>
            <h3 className="font-bold text-lg mb-2">UGC Avatar Generator</h3>
            <p className="text-gray-600 text-sm">
              Create custom AI avatars for the UGC &quot;hook + demo&quot; video
              format
            </p>
          </div>

          {/* Feature 4 */}
          <div className="bg-white rounded-xl p-6 shadow-sm border">
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mb-4">
              <Repeat className="text-green-600" size={20} />
            </div>
            <h3 className="font-bold text-lg mb-2">Automated Campaigns</h3>
            <p className="text-gray-600 text-sm">
              Automatically create & auto-publish content to your TikTok account
            </p>
          </div>

          {/* Feature 5 */}
          <div className="bg-white rounded-xl p-6 shadow-sm border">
            <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
              <Zap className="text-orange-600" size={20} />
            </div>
            <h3 className="font-bold text-lg mb-2">Hook Generator</h3>
            <p className="text-gray-600 text-sm">
              Auto-magically generate and save viral hooks for your videos
            </p>
          </div>

          {/* Feature 6 */}
          <div className="bg-white rounded-xl p-6 shadow-sm border">
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mb-4">
              <ImageIcon className="text-green-600" size={20} />
            </div>
            <h3 className="font-bold text-lg mb-2">
              Create greenscreen meme videos
            </h3>
            <p className="text-gray-600 text-sm">
              Create reactive meme videos about your product or service
            </p>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-4xl font-bold text-center mb-16" id="pricing">
          Choose your plan
        </h2>
        <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {/* Starter Plan */}
          <div className="bg-white rounded-xl p-8 shadow-sm border relative">
            <h3 className="font-bold text-xl mb-2">Starter</h3>
            <div className="flex items-baseline mb-4">
              <span className="text-4xl font-bold">$19</span>
              <span className="text-gray-500 ml-1">/month</span>
            </div>
            <p className="text-gray-700 mb-4">10 videos per month</p>
            <hr className="my-6" />
            <ul className="space-y-4">
              <li className="flex items-start">
                <Video className="mr-2 h-5 w-5 text-gray-500 mt-0.5" />
                <span className="text-sm">10 videos per month</span>
              </li>
              <li className="flex items-start">
                <ImageIcon className="mr-2 h-5 w-5 text-gray-500 mt-0.5" />
                <span className="text-sm">
                  No access to AI slideshow generator
                </span>
              </li>
              <li className="flex items-start">
                <User className="mr-2 h-5 w-5 text-gray-500 mt-0.5" />
                <span className="text-sm">All 200+ UGC avatars</span>
              </li>
              <li className="flex items-start">
                <Zap className="mr-2 h-5 w-5 text-gray-500 mt-0.5" />
                <span className="text-sm">Generate unlimited viral hooks</span>
              </li>
              <li className="flex items-start">
                <User className="mr-2 h-5 w-5 text-gray-500 mt-0.5" />
                <span className="text-sm">
                  Create your own AI avatars (25 images and 5 videos)
                </span>
              </li>
              <li className="flex items-start">
                <X className="mr-2 h-5 w-5 text-gray-500 mt-0.5" />
                <span className="text-sm">Publish to TikTok</span>
              </li>
              <li className="flex items-start">
                <X className="mr-2 h-5 w-5 text-gray-500 mt-0.5" />
                <span className="text-sm">Schedule/automate videos</span>
              </li>
            </ul>
            <button className="mt-8 w-full py-3 px-4 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg font-medium">
              Buy Now
            </button>
          </div>

          {/* Growth Plan */}
          <div className="bg-white rounded-xl p-8 shadow-sm border border-blue-200 relative">
            <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-blue-500 text-white text-xs py-1 px-3 rounded-full">
              Most Popular
            </div>
            <h3 className="font-bold text-xl mb-2">Growth</h3>
            <div className="flex items-baseline mb-4">
              <span className="text-4xl font-bold">$49</span>
              <span className="text-gray-500 ml-1">/month</span>
            </div>
            <p className="text-gray-700 mb-4">50 videos per month</p>
            <hr className="my-6" />
            <ul className="space-y-4">
              <li className="flex items-start">
                <Video className="mr-2 h-5 w-5 text-gray-500 mt-0.5" />
                <span className="text-sm">50 videos per month</span>
              </li>
              <li className="flex items-start">
                <ImageIcon className="mr-2 h-5 w-5 text-gray-500 mt-0.5" />
                <span className="text-sm">
                  Access to AI slideshow generator
                </span>
              </li>
              <li className="flex items-start">
                <User className="mr-2 h-5 w-5 text-gray-500 mt-0.5" />
                <span className="text-sm">All 200+ UGC avatars</span>
              </li>
              <li className="flex items-start">
                <Zap className="mr-2 h-5 w-5 text-gray-500 mt-0.5" />
                <span className="text-sm">Generate unlimited viral hooks</span>
              </li>
              <li className="flex items-start">
                <User className="mr-2 h-5 w-5 text-gray-500 mt-0.5" />
                <span className="text-sm">
                  Create your own AI avatars (100 images and 25 videos)
                </span>
              </li>
              <li className="flex items-start">
                <Check className="mr-2 h-5 w-5 text-gray-500 mt-0.5" />
                <span className="text-sm">Publish to TikTok</span>
              </li>
              <li className="flex items-start">
                <Clock className="mr-2 h-5 w-5 text-gray-500 mt-0.5" />
                <span className="text-sm">Schedule/automate videos</span>
              </li>
            </ul>
            <button className="mt-8 w-full py-3 px-4 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium">
              Buy Now
            </button>
          </div>

          {/* Scale Plan */}
          <div className="bg-white rounded-xl p-8 shadow-sm border relative">
            <h3 className="font-bold text-xl mb-2">Scale</h3>
            <div className="flex items-baseline mb-4">
              <span className="text-4xl font-bold">$95</span>
              <span className="text-gray-500 ml-1">/month</span>
            </div>
            <p className="text-gray-700 mb-4">150 videos per month</p>
            <hr className="my-6" />
            <ul className="space-y-4">
              <li className="flex items-start">
                <Video className="mr-2 h-5 w-5 text-gray-500 mt-0.5" />
                <span className="text-sm">150 videos per month</span>
              </li>
              <li className="flex items-start">
                <ImageIcon className="mr-2 h-5 w-5 text-gray-500 mt-0.5" />
                <span className="text-sm">
                  Access to AI slideshow generator
                </span>
              </li>
              <li className="flex items-start">
                <User className="mr-2 h-5 w-5 text-gray-500 mt-0.5" />
                <span className="text-sm">All 200+ UGC avatars</span>
              </li>
              <li className="flex items-start">
                <Zap className="mr-2 h-5 w-5 text-gray-500 mt-0.5" />
                <span className="text-sm">Generate unlimited viral hooks</span>
              </li>
              <li className="flex items-start">
                <User className="mr-2 h-5 w-5 text-gray-500 mt-0.5" />
                <span className="text-sm">
                  Create your own AI avatars (200 images and 50 videos)
                </span>
              </li>
              <li className="flex items-start">
                <Check className="mr-2 h-5 w-5 text-gray-500 mt-0.5" />
                <span className="text-sm">Publish to TikTok</span>
              </li>
              <li className="flex items-start">
                <Clock className="mr-2 h-5 w-5 text-gray-500 mt-0.5" />
                <span className="text-sm">Schedule/automate videos</span>
              </li>
            </ul>
            <button className="mt-8 w-full py-3 px-4 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg font-medium">
              Buy Now
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-12 mt-12 border-t">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center mb-4">
              <div className="bg-black rounded-md p-2 mr-2">
                <Image
                  src="/placeholder.svg?height=24&width=24"
                  alt="ScrollerAI Logo"
                  width={24}
                  height={24}
                  className="invert"
                />
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-bold mb-4">Product</h3>
            <ul className="space-y-2">
              <li>
                <Link
                  href="#"
                  className="text-gray-600 hover:text-gray-900 text-sm"
                >
                  Features
                </Link>
              </li>
              <li>
                <Link
                  href="#"
                  className="text-gray-600 hover:text-gray-900 text-sm"
                >
                  Pricing
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold mb-4">Company</h3>
            <ul className="space-y-2">
              <li>
                <Link
                  href="#"
                  className="text-gray-600 hover:text-gray-900 text-sm"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  href="#"
                  className="text-gray-600 hover:text-gray-900 text-sm"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold mb-4">Legal</h3>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/privacy-policy"
                  className="text-gray-600 hover:text-gray-900 text-sm"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms-of-service"
                  className="text-gray-600 hover:text-gray-900 text-sm"
                >
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 text-center text-sm text-gray-600">
          © 2025 Scrolling.ai. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
