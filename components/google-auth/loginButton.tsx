"use client";

import { useGoogleLogin } from "@react-oauth/google";
import { Power } from "lucide-react";
import { useEffect } from "react";

const GoogleSignInButton = () => {
  const login = useGoogleLogin({		
    onSuccess: async (tokenResponse) => {
      console.log("DEBUG: onSuccess triggered!");
      console.log("DEBUG: Raw Token Response:", tokenResponse);

      if (!tokenResponse.access_token) {
          console.error("DEBUG: No access_token found in tokenResponse!");
          return;
      }

      try {
        console.log("DEBUG: Attempting to fetch user info...");
        const res = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
          headers: {
            Authorization: `Bearer ${tokenResponse.access_token}`,
          },
        });

        console.log("DEBUG: Fetch response status:", res.status);
        if (!res.ok) {
            const errorBody = await res.text();
            console.error(`DEBUG: Failed to fetch user info. Status: ${res.status}. Body: ${errorBody}`);
            throw new Error(`HTTP error! status: ${res.status}`);
        }

        const user = await res.json();
        console.log("DEBUG: Google user info fetched successfully:", user);

      } catch (error) {
        console.error("DEBUG: Error fetching user info:", error);
      }
    },
    onError: (errorResponse) => {
      console.error("DEBUG: Google login failed! onError triggered.");
      console.error("DEBUG: Error details:", errorResponse);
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