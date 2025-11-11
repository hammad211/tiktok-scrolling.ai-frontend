"use client";
import { useRouter, usePathname } from "next/navigation";

import {
  Home,
  Video,
  Calendar,
  Zap,
  SlidersHorizontal,
  PlaySquare,
  Palette,
  Image,
  LifeBuoy,
  Settings,
  ChevronLeft,
  CreditCard,
  Share2,
  Pencil,
  Users,
  User,
} from "lucide-react";
import type React from "react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { PlanModal } from "./plan-modal";
import { usePlan } from "@/hooks/usePlan";
import { authManager } from "@/lib/auth";

const Sidebar: React.FC = () => {
  const [activeItem, setActiveItem] = useState("home");
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const { plan: userPlan, remainingDays } = usePlan();
  const router = useRouter();
  const pathname = usePathname();

  interface User {
    user: {
      email: string;
      first_name?: string;
      last_name?: string;
    };
  }

  const [user, setUser] = useState<User | null>(null);

  const handleItemClick = (id: string) => {
    setActiveItem(id);
  };

  // Function to determine active item based on current pathname
  const getActiveItemFromPathname = (path: string): string => {
    if (path === "/dashboard") return "home";
    if (path === "/videos") return "videos";
    if (path === "/images") return "images";
    if (path.startsWith("/dashboard/campaigns")) return "campaigns";
    // if (path.startsWith("/dashboard/ads-campaign")) return "ads-campaign";
    if (path === "/avatars") return "avatars";
    if (path === "/ugc") return "hook-demo";
    if (path.startsWith("/dashboard/settings")) return "settings";
    return "home"; // default fallback
  };

  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      setUser(JSON.parse(userStr));
    }
  }, []);

  // Update active item when pathname changes
  useEffect(() => {
    const newActiveItem = getActiveItemFromPathname(pathname);
    setActiveItem(newActiveItem);
  }, [pathname]);

  return (
    <>
      <aside className="w-[250px] min-h-screen bg-[#f5f5f3] border-r border-gray-200 fixed top-0 left-0 flex flex-col">
        <div className="p-4 flex items-center">
          <div className="rounded-md p-1 mt-2">
            <img
              src="/logo.png"
              alt="ScrollerAI Logo"
              width={100}
              height={68}
              onClick={() => {
                handleItemClick("home");
                router.push("/dashboard");
              }}
            />
          </div>
        </div>

        <nav className="flex-1 px-2">
          <div className="space-y-1">
            <NavItem
              id="home"
              href="/dashboard"
              icon={<Home size={18} />}
              label="Home"
              isActive={activeItem === "home"}
              onClick={() => handleItemClick("home")}
            />
            <NavItem
              id="videos"
              href="/videos"
              icon={<Video size={18} />}
              label="Videos"
              isActive={activeItem === "videos"}
              onClick={() => handleItemClick("videos")}
            />
            <NavItem
              id="images"
              href="/images"
              icon={<Image size={18} />}
              label="Images"
              isActive={activeItem === "images"}
              onClick={() => handleItemClick("images")}
            />
            {/* <NavItem
              id="schedule"
              href="#schedule"
              icon={<Calendar size={18} />}
              label="Schedule"
              isActive={activeItem === "schedule"}
              onClick={() => handleItemClick("schedule")}
            /> */}
            <NavItem
              id="campaigns"
              href="/dashboard/campaigns"
              icon={<Zap size={18} />}
              label="Campaigns"
              isActive={activeItem === "campaigns"}
              onClick={() => handleItemClick("campaigns")}
            />
            {/* <NavItem
              id="ads-campaign"
              href="/dashboard/ads-campaign"
              icon={<Share2 size={18} />}
              label="Ads Campaign"
              isActive={activeItem === "ads-campaign"}
              onClick={() => handleItemClick("ads-campaign")}
            /> */}
          </div>

          <div className="mt-6">
            <p className="text-xs text-gray-500 px-3 mb-2">Playground</p>
            <div className="space-y-1">
              {/* <NavItem
                id="slideshows"
                href="/slideshow"
                icon={<SlidersHorizontal size={18} />}
                label="Slideshows"
                isActive={activeItem === "slideshows"}
                onClick={() => handleItemClick("slideshows")}
              /> */}
              <NavItem
                id="avatars"
                href="/avatars"
                icon={<User size={18} />}
                label="Avatars"
                isActive={activeItem === "avatars"}
                onClick={() => handleItemClick("avatars")}
              />
              <NavItem
                id="hook-demo"
                href="/ugc"
                icon={<PlaySquare size={18} />}
                label="Hook + Demo"
                isActive={activeItem === "hook-demo"}
                onClick={() => handleItemClick("hook-demo")}
              />
              {/* <NavItem
                id="avatars"
                href="#avatars"
                icon={<User size={18} />}
                label="Avatars"
                isActive={activeItem === "avatars"}
                onClick={() => handleItemClick("avatars")}
              /> */}
              {/* <NavItem
                id="greenscreen-memes"
                href="#greenscreen-memes"
                icon={<Palette size={18} />}
                label="Greenscreen Memes"
                isActive={activeItem === "greenscreen-memes"}
                onClick={() => handleItemClick("greenscreen-memes")}
              /> */}
            </div>
          </div>
        </nav>

        <div className="mt-auto">
          <div className="px-3 space-y-1">
            <NavItem
              id="support"
              href="#support"
              icon={<LifeBuoy size={18} />}
              label="Support"
              isActive={activeItem === "support"}
              onClick={() => handleItemClick("support")}
            />
            <NavItem
              id="settings"
              href="/dashboard/settings"
              icon={<Settings size={18} />}
              label="Settings"
              isActive={activeItem === "settings"}
              onClick={() => handleItemClick("settings")}
            />
          </div>

          <div className="p-3 text-xs">
            <div className="bg-white rounded-md p-3 border border-gray-200">
              {/* Show videos remaining for all pages */}
              {pathname === "/avatars" && (
              <div className="flex justify-between mb-1">
                <span className="text-gray-700">{userPlan?.videos || 0} videos remaining</span>
              </div>
                )}
              {/* Show avatars remaining only for avatar page */}
              {pathname === "/avatars" && (
                <div className="flex justify-between mb-1">
                  <span className="text-gray-700">{userPlan?.avatars || 0} images remaining</span>
                </div>
              )}
              {/* Show campaigns remaining for all pages except avatar page */}
              {pathname !== "/avatars" && (
                <div className="flex justify-between mb-1">
                  <span className="text-gray-700">{userPlan?.campaigns || 0} videos remaining</span>
                </div>
              )}
              <div className="text-gray-500 mb-2">Resets in {remainingDays} days</div>
              <div className="h-1 w-full bg-gray-200 rounded-full mb-3">
                <div className="h-1 bg-blue-500 rounded-full w-1/3"></div>
              </div>
              <button
                className="w-full text-center py-1.5 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                onClick={() => setShowPlanModal(true)}
              >
                Manage Plan
              </button>
            </div>
          </div>

          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="w-full p-3 flex items-center border-t border-gray-200 hover:bg-gray-100 transition-colors"
            >
              <div className="w-6 h-6 rounded-full bg-gray-300 flex items-center justify-center text-xs text-gray-600 mr-2">
                {user?.user?.first_name?.charAt(0)?.toUpperCase() || "T"}
              </div>
              <div className="text-xs">
                <div className="font-medium">
                  {user?.user
                    ? `${user.user.first_name} ${user.user.last_name}`
                    : "Test"}
                </div>
                <div className="text-gray-500 truncate text-[10px]">
                  {user?.user?.email}
                </div>
              </div>
            </button>

            {showUserMenu && (
              <div className="absolute bottom-full left-0 w-full bg-white border border-gray-200 rounded-t-md shadow-lg overflow-hidden">
                <div className="border-l-2 border-blue-400">
                  <div className="p-3 border-b border-gray-100 flex items-center">
                    <div className="w-6 h-6 rounded-full bg-gray-300 flex items-center justify-center text-xs text-gray-600 mr-2">
                      {user?.user?.first_name?.charAt(0)?.toUpperCase() || "T"}
                    </div>
                    <div>
                      <div className="font-medium text-xs">
                        {user?.user
                          ? `${user.user.first_name} ${user.user.last_name}`
                          : "Test"}
                      </div>

                      <div className="text-gray-500 text-[10px]">
                        {user?.user?.email}
                      </div>
                    </div>
                  </div>

                  <div className="py-2 px-4">
                    <button className="w-full flex items-center px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                      <CreditCard className="w-4 h-4 mr-3 text-gray-500" />
                      Billing
                    </button>
                    <button className="w-full flex items-center px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                      <Settings className="w-4 h-4 mr-3 text-gray-500" />
                      Settings
                    </button>
                    <div className="w-full flex items-center justify-between px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                      <button className="flex items-center">
                        <Share2 className="w-4 h-4 mr-3 text-gray-500" />
                        Affiliate
                      </button>
                      <Pencil className="w-3 h-3 text-gray-400" />
                    </div>
                    <button className="w-full flex items-center mb-2 px-3 py-2 text-sm text-gray-700 bg-blue-50 hover:bg-blue-100 rounded-md">
                      <Users className="w-4 h-4 mr-3 text-gray-500" />
                      Switch Accounts
                    </button>

                    <button
                      onClick={() => {
                        authManager.logout();
                      }}
                      className="w-full flex items-center px-3 py-2 text-sm text-red-600 bg-red-50 hover:bg-red-100 rounded-md"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>

      <PlanModal
        isOpen={showPlanModal}
        onClose={() => setShowPlanModal(false)}
      />
    </>
  );
};

interface NavItemProps {
  id: string;
  href: string;
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
}

const NavItem: React.FC<NavItemProps> = ({
  href,
  icon,
  label,
  isActive,
  onClick,
}) => {
  return (
    <Link
      href={href}
      className={`flex items-center px-3 py-2 text-sm rounded-md ${
        isActive
          ? "bg-white text-black font-medium border border-gray-300"
          : "text-gray-700 hover:bg-white/60"
      }`}
      onClick={onClick}
    >
      <span className="mr-3 text-gray-500">{icon}</span>
      {label}
    </Link>
  );
};

export default Sidebar;
