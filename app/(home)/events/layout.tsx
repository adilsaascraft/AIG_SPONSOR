"use client";

import { usePathname } from "next/navigation";
import HomeNavbar from "@/components/HomeNavbar";

export default function EventsLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  const pathname = usePathname();
  const showNavbar = pathname === "/events";

  return (
    <div className="min-h-screen flex flex-col">
      {showNavbar && <HomeNavbar />}
      <main className="flex-1">{children}</main>
    </div>
  );
}
