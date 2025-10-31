"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, CheckCircle, XCircle } from "lucide-react";

const MagicLink = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL;

  const [status, setStatus] = useState<
    "loading" | "success" | "error" | "expired"
  >("loading");
  const [message, setMessage] = useState("Authorizing your account...");

  useEffect(() => {
    const token = searchParams.get("token");
    const email = searchParams.get("email");

    if (!token) {
      setStatus("error");
      setMessage("Invalid or missing token.");
      return;
    }

    const verifyMagicLink = async () => {
      try {
        const res = await fetch(`${baseUrl}/verify-magic-link/`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ email, token }),
        });

        const data = await res.json();

        if (res.status === 404) {
          setStatus("expired");
          setMessage("Magic link expired. Please request a new one.");
          setTimeout(() => router.push("/login"), 2000);
          return;
        }

        if (!res.ok) {
          setStatus("error");
          setMessage(data.error || "Magic link invalid.");
          setTimeout(() => router.push("/login"), 2000);
          return;
        }

        if (data.success) {
          setStatus("success");
          setMessage("✅ Successfully authorized! Redirecting...");
          const payload = {
            access: "",
            refresh: "",
            user: {
              email: data.email,
              token: data.token,
              first_name: "",
              last_name: "",
            },
          };
          localStorage.setItem("user", JSON.stringify(payload));
          localStorage.setItem("jwtToken", data.token);

          setTimeout(() => router.push("/dashboard"), 2000);
        }
      } catch (error) {
        console.error("Error verifying magic link:", error);
        setStatus("error");
        setMessage("Something went wrong. Redirecting to login...");
        setTimeout(() => router.push("/login"), 2000);
      }
    };

    verifyMagicLink();
  }, [searchParams]);

  const renderIcon = () => {
    switch (status) {
      case "loading":
        return <Loader2 className="animate-spin text-blue-500 w-10 h-10" />;
      case "success":
        return <CheckCircle className="text-green-500 w-10 h-10" />;
      case "error":
      case "expired":
        return <XCircle className="text-red-500 w-10 h-10" />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col w-full items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="bg-white rounded-2xl shadow-md p-8 max-w-md w-full text-center">
        <div className="flex flex-col items-center justify-center gap-4">
          {renderIcon()}
          <h1 className="text-2xl font-semibold text-gray-800">
            {status === "loading" ? "Verifying..." : "Magic Link Login"}
          </h1>
          <p
            className={`text-gray-600 ${
              status !== "loading" ? "transition-all duration-300" : ""
            }`}
          >
            {message}
          </p>
          {status === "loading" && (
            <div className="mt-6">
              <div className="h-1.5 w-40 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-1.5 bg-blue-500 animate-pulse w-2/3 rounded-full"></div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MagicLink;
