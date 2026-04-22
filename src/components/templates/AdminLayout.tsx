"use client";

import * as React from "react";
import { AdminSidebar, AdminTopBar } from "@/components/organisms";
import { usePathname } from "next/navigation";

/**
 * AdminLayout — Template
 *
 * Base layout for all admin dashboard pages.
 * Features a fixed sidebar, top bar, and main content area.
 */

export interface AdminLayoutProps {
  children: React.ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const pathname = usePathname();

  // Simple title mapper based on pathname
  const getTitle = () => {
    if (!pathname) return "Dashboard";
    if (pathname === "/admin") return "Overview";
    const segments = pathname.split("/");
    const lastSegment = segments[segments.length - 1];
    return lastSegment 
      ? lastSegment.charAt(0).toUpperCase() + lastSegment.slice(1).replace("-", " ")
      : "Dashboard";
  };

  return (
    <div className="flex min-h-screen bg-[var(--surface)] w-full" dir="ltr">
      <AdminSidebar activePath={pathname ?? undefined} />
      
      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        <AdminTopBar title={getTitle()} />
        
        <main className="flex-1 p-8 max-w-[1400px] mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
}
