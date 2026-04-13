"use client";

import Sidebar from "@/components/Sidebar";
import DashboardNavbar from "@/components/DashboardNavbar";
import MobileNavbar from "@/components/MobileNavbar";
import { Toaster } from "sonner";
import { useBreakpoint } from "@/hooks/useDevice";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const breakpoint = useBreakpoint();

  // Desktop = width >= 1280px
  const isDesktop = breakpoint === "xl" || breakpoint === "xl2" || breakpoint === "2xl";

  return (
    <>
      {/* 🔹 Dashboard Navbar always visible */}
      <div className="w-full text-white bg-gradient-to-r from-[#0A0E80] via-[#0E3C96] to-[#75a8f2] dark:from-[#1a1a1a] dark:via-[#222] dark:to-[#444] shadow-md sticky top-0 z-50">
        <DashboardNavbar />
      </div>

      {/* 🔹 Mobile Navbar only when width < 1280px */}
      {!isDesktop && <MobileNavbar />}

      <div className="flex min-h-screen">
        
        {/* 🔹 Sidebar only when width >= 1280px */}
        {isDesktop && (
          <div className="w-auto">
            <Sidebar />
          </div>
        )}

        {/* 🔹 Main Content */}
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </div>

      <Toaster richColors position="bottom-right" closeButton />
    </>
  );
}
