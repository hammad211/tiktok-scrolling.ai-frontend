import type React from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import AppLayout from "@/components/appLayout";
import { GoogleOAuthProvider } from '@react-oauth/google';

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  //title: "ScrollerAI - Automate TikToks that drive traffic to your website",
  title: "Scrolling.ai",
  description: "It's like a gen z marketing team, but way cheaper",
  generator: 'v0.dev',
  icons: {
    icon: "/favicon.png"  // path relative to the `public` folder
  }
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  if (!googleClientId) {
    console.error("FATAL ERROR: NEXT_PUBLIC_GOOGLE_CLIENT_ID environment variable is not set.");
  }


  return (
    <html lang="en">
      <body className={inter.className}>
        {googleClientId ? (
          <GoogleOAuthProvider clientId={googleClientId}>
            <AppLayout>{children}</AppLayout>
          </GoogleOAuthProvider>
        ) : (
           <AppLayout>
              <div>Error: Google Auth is not configured properly (Missing Client ID).</div>
           </AppLayout>
        )}
      </body>
    </html>
  );
}
