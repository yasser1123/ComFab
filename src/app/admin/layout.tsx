"use client"
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  Tags,
  ShoppingCart,
  Users,
  Video,
  Star,
  Settings,
  LogOut,
  BarChart3,
  HelpCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { signOut } from "next-auth/react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const navItems = [
    { icon: LayoutDashboard, label: "Overview", href: "/admin" },
    { icon: Package, label: "Products", href: "/admin/products" },
    { icon: Tags, label: "Categories", href: "/admin/categories" },
    { icon: ShoppingCart, label: "Orders", href: "/admin/orders" },
    { icon: Users, label: "Customers", href: "/admin/customers" },
    { icon: Video, label: "Videos", href: "/admin/videos" },
    { icon: Star, label: "Success Stories", href: "/admin/success-stories" },
    { icon: BarChart3, label: "Insights", href: "/admin/insights" },
  ];

  return (
    <div className="flex min-h-screen bg-[#f8f9fc] w-full" dir="ltr">
      {/* Sidebar */}
      <aside className="w-64 bg-[#f8f9fc] flex-shrink-0 fixed inset-y-0 left-0 z-50 flex flex-col p-4 gap-2">
        {/* Logo */}
        <div className="mb-10 px-4">
          <h1 className="text-lg font-black text-[#6c3fc2]">ComFab CMS</h1>
          <p className="text-[10px] uppercase tracking-widest text-[#7b7484]">Clinical Command Center</p>
        </div>

        {/* Nav */}
        <nav className="flex-grow space-y-1">
          {navItems.map((item, i) => (
            <Link
              key={i}
              href={item.href}
              className="flex items-center gap-3 px-4 py-3 text-[#7b7484] hover:text-[#6c3fc2] hover:translate-x-1 transition-all duration-200 rounded-xl"
            >
              <item.icon className="h-4 w-4" />
              <span className="text-sm font-medium">{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Bottom */}
        <div className="mt-auto pt-6 space-y-1">
          <Link
            href="/admin/settings"
            className="flex items-center gap-3 px-4 py-3 text-[#7b7484] hover:text-[#6c3fc2] hover:translate-x-1 transition-all duration-200 rounded-xl"
          >
            <Settings className="h-4 w-4" />
            <span className="text-sm font-medium">Settings</span>
          </Link>
          <Button
            variant="ghost"
            className="w-full justify-start text-[#7b7484] hover:text-[#6c3fc2] gap-3 px-4"
            onClick={() => signOut({callbackUrl: "/"})}
          >
            <LogOut className="h-4 w-4" />
            <span className="text-sm font-medium">Log out</span>
          </Button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        <header className="bg-white/70 backdrop-blur-xl sticky top-0 z-40 flex justify-between items-center w-full px-8 py-4 shadow-sm shadow-[#6c3fc2]/5">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold tracking-tight text-[#6c3fc2]">Admin Dashboard</h2>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/" className="text-[#7b7484] hover:text-[#6c3fc2]">View Storefront →</Link>
            </Button>
            <div className="h-8 w-8 rounded-full overflow-hidden ring-2 ring-[#ccc3d5]/40 gradient-primary flex items-center justify-center text-white font-bold text-sm">
              A
            </div>
          </div>
        </header>

        <main className="flex-1 p-8 max-w-[1400px] mx-auto w-full">{children}</main>
      </div>
    </div>
  );
}
