"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, HelpCircle, Star } from "lucide-react";
import Image from "next/image";
import { Textarea } from "@/components/ui/textarea";

const examplePlaceholders = [
  "e.g. Indian girl, sunset in background",
  "e.g. Man walking dog in park",
  "e.g. Child playing with kite",
  "e.g. Person riding a bike on beach",
];

export default function DashboardPage() {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [placeholder, setPlaceholder] = useState("");
  const [index, setIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [images, setImages] = useState<{ id: string; url: string }[]>([]);
  const [videos, setVideos] = useState<{ id: string; url: string }[]>([]);
  const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL;

  useEffect(() => {
    fetchMedia("videos", setVideos);
    fetchMedia("images", setImages, { latest: true });
  }, []);

  const fetchMedia = async (
    type: "videos" | "images",
    setter: Function,
    extraPayload: Record<string, unknown> = {}
  ) => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const endpoint = type === "videos" ? "get-all-videos" : "get-all-images";
      const res = await fetch(`${baseUrl}/${endpoint}/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: user?.user?.email, ...extraPayload }),
      });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const data = await res.json();
      setter(data[type] || []);
    } catch (err) {
      console.error(`Error fetching ${type}:`, err);
    }
  };

  const handleGenerate = async () => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const email = user.user?.email;
    const prompt = textareaRef.current?.value.trim();

    if (!email || !prompt) return alert("Missing email or prompt.");

    const loadingId = `loading-${Date.now()}`;
    setImages((prev) => [{ id: loadingId, url: "loading" }, ...prev.slice(0, -1)]);

    try {
      const res = await fetch(`${baseUrl}/api/generate-image/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, prompt, style: "realistic", aspect_ratio: "1:1" }),
      });
      await res.json();
      fetchMedia("images", setImages, { latest: true });
    } catch (error) {
      console.error("Error generating image:", error);
      setImages((prev) => prev.filter((img) => img.id !== loadingId));
    }
  };

  useEffect(() => {
    const currentText = examplePlaceholders[index];
    if (charIndex < currentText.length) {
      const timeout = setTimeout(() => {
        setPlaceholder((prev) => prev + currentText[charIndex]);
        setCharIndex((prev) => prev + 1);
      }, 60);
      return () => clearTimeout(timeout);
    } else {
      const timeout = setTimeout(() => {
        setPlaceholder("");
        setCharIndex(0);
        setIndex((prev) => (prev + 1) % examplePlaceholders.length);
      }, 2000);
      return () => clearTimeout(timeout);
    }
  }, [charIndex, index]);

  return (
    <div className="flex min-h-screen flex-col bg-white p-6">
      <HeaderSection />
      <PromptSection
        textareaRef={textareaRef}
        placeholder={placeholder}
        handleGenerate={handleGenerate}
        images={images}
      />
      <VideoSection videos={videos} />
    </div>
  );
}

function HeaderSection() {
  return (
    <div className="mb-8 flex justify-end">
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <span>What is this tool?</span>
        <Button variant="ghost" size="icon" className="h-6 w-6 rounded-full">
          <HelpCircle className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

function PromptSection({ textareaRef, placeholder, handleGenerate, images }: any) {
  return (
    <div className="mx-auto w-full max-w-2xl mt-60">
      <h1 className="mb-6 text-center text-2xl font-semibold text-gray-800">
        What is the person doing?
      </h1>

      <div className="relative mb-2">
        <Textarea
          className="rounded-md border border-gray-300 pl-4 pr-12 text-gray-700 shadow-sm"
          placeholder={placeholder}
          ref={textareaRef}
          rows={2}
        />
        <Button
          className="absolute right-1 top-1 h-10 w-10 rounded-md bg-gray-200 p-0 hover:bg-gray-300"
          aria-label="Submit"
          onClick={handleGenerate}
        >
          <ArrowRight className="h-5 w-5 text-gray-600" />
        </Button>
      </div>

      <div className="mb-6 text-sm text-gray-500 text-center">or upload a photo</div>

      <div className="mb-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-medium text-gray-800">Recent photos</h2>
          <Button variant="link" className="text-sm text-gray-500 hover:text-gray-700">
            View photos
          </Button>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {images.map(({ id, url }: any) => (
            <div
              key={id}
              className="aspect-square overflow-hidden rounded-md bg-gray-100 flex items-center justify-center"
            >
              {url === "loading" ? (
                <span className="text-sm text-gray-500 animate-pulse">Generating...</span>
              ) : (
                <Image
                  src={url}
                  alt={`Recent photo ${id}`}
                  width={80}
                  height={80}
                  className="h-full w-full object-cover"
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function VideoSection({ videos }: { videos: { id: string; url: string }[] }) {
  return (
    <>
      <div className="mb-4 flex items-center justify-between mt-60">
        <h2 className="text-lg font-medium text-gray-800">Recent Videos</h2>
        <Button variant="ghost" size="sm" className="flex items-center gap-1 text-sm text-gray-500">
          <Star className="h-4 w-4" />
          Show favorites
        </Button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {videos.map(({ id, url }) => (
          <div key={id} className="relative rounded-lg overflow-hidden bg-gray-100 aspect-[9/16]">
            <video src={url} controls className="w-full h-full object-cover" />
          </div>
        ))}
      </div>
    </>
  );
}