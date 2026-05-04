"use client";

import { cn } from "@/lib/utils";
import { NavItem } from "@/components/molecules/NavItem";
import { Button } from "@/components/atoms/Button";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  Package,
  Tags,
  ShoppingCart,
  Users,
  Video,
  Star,
  BarChart3,
  Settings,
  LogOut,
  HelpCircle,
  Stethoscope,
  Percent,
} from "lucide-react";

/**
 * AdminSidebar — Organism
 *
 * Fixed sidebar navigation for the admin CMS.
 * Matches Admin_Dashboard.html Stitch pattern.
 */

const navItems = [
  { icon: LayoutDashboard, label: "Overview", href: "/admin" },
  { icon: Package, label: "Products", href: "/admin/products" },
  { icon: Tags, label: "Categories", href: "/admin/categories" },
  { icon: ShoppingCart, label: "Orders", href: "/admin/orders" },
  { icon: Users, label: "Customers", href: "/admin/customers" },
  { icon: Stethoscope, label: "Doctors", href: "/admin/doctors" },
  { icon: Percent, label: "Discount Tiers", href: "/admin/discount-tiers" },
  { icon: Video, label: "Videos", href: "/admin/videos" },
  { icon: Star, label: "Success Stories", href: "/admin/success-stories" },
  { icon: BarChart3, label: "Insights", href: "/admin/insights" },
  { icon: Settings, label: "Settings", href: "/admin/settings" },
];

export interface AdminSidebarProps {
  activePath?: string;
  className?: string;
}

export function AdminSidebar({ activePath, className }: AdminSidebarProps) {
  return (
    <aside
      className={cn(
        "h-screen w-64 fixed left-0 top-0 z-50 bg-[var(--surface)] flex flex-col p-4 gap-2",
        className
      )}
    >
      <div className="mb-10 px-4">
        <h1 className="text-lg font-black text-[var(--primary)]">ComFab CMS</h1>
        <p className="text-[10px] uppercase tracking-widest text-[var(--outline)]">
          Clinical Command Center
        </p>
      </div>

      <nav className="flex-grow space-y-1">
        {navItems.map((item) => (
          <NavItem
            key={item.href}
            href={item.href}
            label={item.label}
            icon={item.icon}
            variant="sidebar"
            isActive={
              activePath === item.href ||
              (item.href !== "/admin" && activePath?.startsWith(item.href))
            }
          />
        ))}
      </nav>

      <div className="mt-auto pt-6 border-t border-[var(--outline-variant)]/20 space-y-1">
        <NavItem href="/admin/support" label="Support" icon={HelpCircle} variant="sidebar" />
        <Button
          variant="ghost"
          className="w-full justify-start text-[var(--outline)] hover:text-[var(--primary)] gap-3 px-4"
          onClick={() => signOut({ callbackUrl: "/" })}
        >
          <LogOut className="h-4 w-4" />
          <span className="text-sm font-medium">Log out</span>
        </Button>
      </div>
    </aside>
  );
}
