"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, FC } from "react";
import Sidebar from "../shared/sidebar";

const AppLayout: FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathName = usePathname();
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  const publicPaths = ["/privacy-policy", "/terms-of-service"];
  const isPublicPage = publicPaths.includes(pathName);

  useEffect(() => {
    const token = localStorage.getItem("jwtToken");

    if (isPublicPage) {
      setIsAuthenticated(true);
    } else if (!token && pathName !== "/") {
      router.replace("/");
    } else {
      setIsAuthenticated(true);
    }
  }, [pathName, router, isPublicPage]);

  if (isAuthenticated === null && pathName !== "/") {
    return null;
  }

  if (pathName === "/") return children;

  return (
    <>
      {!isPublicPage && <Sidebar />}
      <div
        className={`flex h-screen ${!isPublicPage ? "ml-[250px]" : ""}`}
        style={!isPublicPage ? { width: "calc(100% - 250px)" } : undefined}
      >
        {children}
      </div>
    </>
  );
};

export default AppLayout;
