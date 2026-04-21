"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { Input } from "@/components/atoms/Input";
import { Button } from "@/components/atoms/Button";
import { Search, Bell, Settings } from "lucide-react";

/**
 * AdminTopBar — Organism
 *
 * Glass header with search, notifications, and avatar for admin.
 * Matches Admin_Dashboard.html Stitch pattern.
 */

export interface AdminTopBarProps {
  title?: string;
  className?: string;
}

export function AdminTopBar({ title = "Admin Dashboard", className }: AdminTopBarProps) {
  return (
    <header
      className={cn(
        "bg-white/70 backdrop-blur-xl sticky top-0 z-40 flex justify-between items-center w-full px-8 py-4 shadow-sm shadow-[var(--primary)]/5",
        className
      )}
    >
      <div className="flex items-center gap-4">
        <h2 className="text-xl font-bold tracking-tight text-[var(--primary)]">{title}</h2>
      </div>

      <div className="flex items-center gap-6">

        <div className="flex items-center gap-3">

          {/* Storefront link */}
          <Button variant="ghost" size="sm" asChild>
            <Link href="/" className="text-[var(--outline)] hover:text-[var(--primary)]">
              View Storefront →
            </Link>
          </Button>

          {/* Avatar */}
          <div className="h-8 w-8 rounded-full overflow-hidden ring-2 ring-[var(--outline-variant)]/40 gradient-primary flex items-center justify-center text-white font-bold text-sm ms-2">
            A
          </div>
        </div>
      </div>
    </header>
  );
}
