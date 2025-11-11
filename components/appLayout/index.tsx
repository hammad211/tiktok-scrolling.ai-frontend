"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, FC } from "react";
import Sidebar from "../shared/sidebar";
import { authManager } from "@/lib/auth";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const AppLayout: FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathName = usePathname();
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [isChecking, setIsChecking] = useState(true);

  const publicPaths = ["/privacy-policy", "/terms-of-service", "/magic-login"];
  const isPublicPage = publicPaths.includes(pathName);

  useEffect(() => {
    const checkAuthentication = () => {
      if (isPublicPage) {
        setIsAuthenticated(true);
        setIsChecking(false);
        return;
      }

      if (pathName === "/") {
        setIsAuthenticated(true);
        setIsChecking(false);
        return;
      }

      // Check if user is authenticated
      const isAuth = authManager.isAuthenticated();
      
      if (!isAuth && pathName !== "/") {
        // Clear any stale data and redirect to login
        authManager.logout();
        router.replace("/");
        return;
      }

      setIsAuthenticated(isAuth);
      setIsChecking(false);
    };

    checkAuthentication();

    // Set up periodic authentication check (every 30 seconds)
    const interval = setInterval(checkAuthentication, 30 * 1000);

    return () => clearInterval(interval);
  }, [pathName, router, isPublicPage]);

  if (isChecking && pathName !== "/") {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (isAuthenticated === null && pathName !== "/") {
    return null;
  }

  if (pathName === "/") return (
    <>
      {children}
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
        className="toast-container"
      />
    </>
  );

  return (
    <>
      {!isPublicPage && <Sidebar />}
      <div
        className={`flex h-screen ${!isPublicPage ? "ml-[250px]" : ""}`}
        style={!isPublicPage ? { width: "calc(100% - 250px)" } : undefined}
      >
        {children}
      </div>
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
        className="toast-container"
      />
    </>
  );
};

export default AppLayout;
