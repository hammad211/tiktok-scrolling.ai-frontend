"use client";

import { useGoogleLogin } from "@react-oauth/google";
import { Power } from "lucide-react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

const GoogleSignInButton = () => {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("google_token");
    if (token) {
      console.log(
        "DEBUG: Token found in localStorage, redirecting to dashboard..."
      );
      router.push("/dashboard");
    }
  }, [router]);

  const login = useGoogleLogin({
    flow: "implicit",
    onSuccess: async (tokenResponse) => {
      console.log("DEBUG: Raw Token Response:", tokenResponse);

      if (!tokenResponse.access_token) {
        console.error("DEBUG: No access_token found in tokenResponse!");
        return;
      }

      try {
        localStorage.setItem("google_token", tokenResponse.access_token);
        console.log("DEBUG: Token saved to localStorage");

        const res = await fetch(
          "https://www.googleapis.com/oauth2/v3/userinfo",
          {
            headers: {
              Authorization: `Bearer ${tokenResponse.access_token}`,
            },
          }
        );

        if (!res.ok) {
          const errorBody = await res.text();
          throw new Error(
            `HTTP error! status: ${res.status}, body: ${errorBody}`
          );
        }

        const user = await res.json();
        console.log("DEBUG: Google user info fetched successfully:", user);

        router.push("/dashboard");
      } catch (error) {
        console.error("DEBUG: Error during login flow:", error);
      }
    },
    onError: (errorResponse) => {
      console.error("DEBUG: Google login failed!", errorResponse);
    },
  });

  return (
    <button
      onClick={() => {
        console.log("DEBUG: Button clicked, calling login()...");
        login();
      }}
      className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-full font-medium"
    >
      <Power size={20} />
      Start Now
    </button>
  );
};

export default GoogleSignInButton;
