"use client";

import { Power, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useGoogleAuth } from "@/hooks/useGoogleAuth";
import { FcGoogle } from "react-icons/fc";

interface GoogleSignInButtonProps {
  className?: string;
  label?: string;
  email?: string;
  type?: string;
  setEmail: (value: string) => void;
}

const GoogleSignInButton: React.FC<GoogleSignInButtonProps> = ({
  className = "",
  label = "Continue with Google",
  email = "",
  type = "",
  setEmail,
}) => {
  const router = useRouter();
  const {
    handleGoogleLogin,
    isLoading: googleLoading,
    error,
  } = useGoogleAuth();
  const [isSending, setIsSending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL;

  useEffect(() => {
    const token = localStorage.getItem("jwtToken");
    if (token) {
      router.push("/dashboard");
    }
  }, [router]);

  const isValidDomain = (email: string): boolean => {
    const domain = email.split("@")[1]?.toLowerCase();
    return !!domain;
  };

  const isValidEmail = (email: string): boolean => {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) return false;

    const domain = email.split("@")[1]?.toLowerCase();

    if (!domain.endsWith(".com")) {
      return false;
    }

    return true;
  };

  const handleClick = async () => {
    if (type === "gmaillogin") {
      handleGoogleLogin();
      return;
    }
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      setMessage("⚠️ Please enter a valid email address.");
      return;
    }

    const isGmail = email.toLowerCase().endsWith("@gmail.com");

    if (isGmail || type === "gmaillogin") {
      handleGoogleLogin();
      return;
    }

    if (!isValidDomain(email)) {
      setMessage(
        "❌ Unsupported email domain. Please use Gmail, Yahoo, or Outlook."
      );
      return;
    }

    if (!isValidEmail(email)) {
      setMessage("❌ Invalid email.");
      return;
    }
    setIsSending(true);
    setMessage(null);

    try {
      const res = await fetch(`${baseUrl}/send-magic-link/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (res.ok) {
        setMessage(
          `✅ Check your inbox at ${email} for the magic login link! 
           (If you don’t see it, check your spam folder.)`
        );
        setEmail("");
      } else {
        setMessage("❌ Failed to send magic link. Please try again.");
      }
    } catch (err) {
      console.error("Magic link error:", err);
      setMessage("⚠️ Something went wrong while sending the magic link.");
    } finally {
      setIsSending(false);
    }
  };

  const loading = googleLoading || isSending;

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        onClick={handleClick}
        disabled={loading}
        className={`flex items-center justify-center
        px-5 py-2 rounded-full font-medium shadow-md
          disabled:opacity-60 disabled:cursor-not-allowed ${className}`}
      >
        {loading ? (
          <Loader2 className="animate-spin" size={20} />
        ) : (
          <>{type === "gmaillogin" && <FcGoogle size={20} />} &nbsp;&nbsp;</>
        )}

        {loading ? "Please wait..." : label}
      </button>

      {message && (
        <p
          className={`text-sm text-center px-4 ${
            message.startsWith("✅")
              ? "text-black-500"
              : message.startsWith("❌")
              ? "text-red-500"
              : "text-yellow-500"
          }`}
        >
          {message}
        </p>
      )}

      {error && (
        <p className="text-red-500 text-sm text-center">{error.message}</p>
      )}
    </div>
  );
};

export default GoogleSignInButton;
