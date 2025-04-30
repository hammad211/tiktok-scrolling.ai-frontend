"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, FC } from "react";
import Sidebar from "../shared/sidebar";

const AppLayout: FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathName = usePathname();
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("google_token");

    if (!token && pathName !== "/") {
      router.replace("/");
    } else {
      setIsAuthenticated(true);
    }
  }, [pathName, router]);

  if (isAuthenticated === null && pathName !== "/") {
    return null;
  }

  if (pathName === "/") return children;

  return (
    <>
      <Sidebar />
      <div
        className="flex h-screen ml-[250px]"
        style={{ width: "calc(100% - 250px)" }}
      >
        {children}
      </div>
    </>
  );
};

export default AppLayout;
