"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import {
  User,
  MapPin,
  ShoppingBag,
  Heart,
  LogOut,
  ChevronLeft,
} from "lucide-react";

const navItems = [
  { href: "/account", label: "الملف الشخصي", icon: User, exact: true },
  { href: "/account/addresses", label: "عناوين الشحن", icon: MapPin },
  { href: "/account/orders", label: "طلباتي", icon: ShoppingBag },
  { href: "/account/wishlist", label: "المفضلة", icon: Heart },
];

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { data: session } = useSession();

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  };

  return (
    <main className="min-h-screen bg-slate-50/50">
      {/* Account Header */}
      <div className="gradient-hero text-white py-8">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-3 mb-1">
            <Link
              href="/"
              className="text-white/60 hover:text-white transition-colors"
            >
              <ChevronLeft className="h-5 w-5 rotate-180 rtl:rotate-0" />
            </Link>
            <h1 className="text-2xl font-extrabold">حسابي</h1>
          </div>
          {session?.user && (
            <p className="text-white/60 text-sm">
              مرحباً، {session.user.name}
            </p>
          )}
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <aside className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm sticky top-24">
              {/* User Info */}
              {session?.user && (
                <div className="flex items-center gap-3 p-3 mb-3 rounded-xl bg-slate-50">
                  <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-white font-bold text-sm">
                    {session.user.name?.[0]?.toUpperCase() || "U"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm truncate">
                      {session.user.name}
                    </p>
                    <p className="text-xs text-slate-400 truncate">
                      {session.user.email}
                    </p>
                  </div>
                </div>
              )}

              {/* Nav Links */}
              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href, item.exact);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                        active
                          ? "bg-[#32b0b0]/10 text-[#1e9090]"
                          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      }`}
                    >
                      <Icon className="h-4.5 w-4.5" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>

              {/* Logout */}
              <div className="mt-4 pt-4 border-t border-slate-100">
                <Button
                  variant="ghost"
                  className="w-full justify-start gap-3 text-red-500 hover:text-red-600 hover:bg-red-50"
                  onClick={() => signOut({ callbackUrl: "/" })}
                >
                  <LogOut className="h-4 w-4" />
                  تسجيل الخروج
                </Button>
              </div>
            </div>
          </aside>

          {/* Content */}
          <div className="lg:col-span-3">{children}</div>
        </div>
      </div>
    </main>
  );
}
