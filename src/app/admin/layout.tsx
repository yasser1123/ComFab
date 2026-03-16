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
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/admin" },
    { icon: Package, label: "Products", href: "/admin/products" },
    { icon: Tags, label: "Categories", href: "/admin/categories" },
    { icon: ShoppingCart, label: "Orders", href: "/admin/orders" },
    { icon: Users, label: "Customers", href: "/admin/customers" },
    { icon: Video, label: "Videos", href: "/admin/videos" },
    { icon: Star, label: "Success Stories", href: "/admin/success-stories" },
    { icon: Settings, label: "Settings", href: "/admin/settings" },
  ];

  return (
    <div className="flex min-h-screen bg-slate-50 w-full" dir="ltr">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-950 text-slate-300 flex-shrink-0 fixed inset-y-0 left-0 z-50 flex flex-col">
        {/* Logo */}
        <div className="h-16 flex items-center px-6 border-b border-slate-800/60">
          <Link href="/admin" className="text-xl font-extrabold">
            <span className="gradient-text">ComFab</span>
            <span className="text-slate-400 text-sm font-normal ms-2">Admin</span>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-0.5 mt-2 overflow-y-auto">
          {navItems.map((item, i) => (
            <Link
              key={i}
              href={item.href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-800 hover:text-white transition-colors group"
            >
              <item.icon className="h-4 w-4 group-hover:text-[#32b0b0] transition-colors" />
              <span className="text-sm font-medium">{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Bottom */}
        <div className="p-4 border-t border-slate-800/60">
          <Button
            variant="ghost"
            className="w-full justify-start text-slate-400 hover:text-white hover:bg-slate-800 gap-3 px-3"
          >
            <LogOut className="h-4 w-4" />
            <span className="text-sm font-medium">Log out</span>
          </Button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-8 sticky top-0 z-40">
          <div className="flex items-center gap-3">
            <div className="w-1.5 h-6 gradient-primary rounded-full" />
            <h1 className="text-base font-semibold text-slate-800">Admin Dashboard</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/" className="text-slate-500">View Storefront →</Link>
            </Button>
            <div className="h-8 w-8 rounded-xl gradient-primary flex items-center justify-center text-white font-bold text-sm shadow-gradient">
              A
            </div>
          </div>
        </header>

        <main className="flex-1 p-8">{children}</main>
      </div>
    </div>
  );
}
