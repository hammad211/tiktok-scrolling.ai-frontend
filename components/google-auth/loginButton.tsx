"use client";

import { Power, Loader2 } from "lucide-react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useGoogleAuth } from "@/hooks/useGoogleAuth";

interface GoogleSignInButtonProps {
  className?: string;
  label?: string;
}

const GoogleSignInButton: React.FC<GoogleSignInButtonProps> = ({
  className = "",
  label = "Start Now",
}) => {
  const router = useRouter();
  const { handleGoogleLogin, isLoading, error } = useGoogleAuth();

  useEffect(() => {
    const token = localStorage.getItem("jwtToken");
    if (token) {
      router.push("/dashboard");
    }
  }, [router]);

  if (error) {
    return (
      <div className="text-red-500 text-center p-4">
        {error.message}
      </div>
    );
  }

  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        handleGoogleLogin();
      }}
      disabled={isLoading}
      className={`flex items-center gap-2 ${className} text-white px-6 py-3 rounded-full font-medium disabled:opacity-50 disabled:cursor-not-allowed`}
    >
      {isLoading ? (
        <Loader2 className="animate-spin" size={20} />
      ) : (
        <Power size={20} />
      )}
      {label}
    </button>
  );
};

export default GoogleSignInButton;
