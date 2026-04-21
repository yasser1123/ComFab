"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { Button } from "@/components/atoms/Button";
import { Heading } from "@/components/atoms/Heading";
import { Icon } from "@/components/atoms/Icon";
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
    <main className="min-h-screen bg-mesh">
      {/* Account Header */}
      <div className="bg-[var(--surface-container-low)] border-b border-[var(--outline-variant)]/10 py-10 relative overflow-hidden">
         <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--primary)]/5 rounded-full blur-[80px] pointer-events-none" />
        <div className="container mx-auto px-4 md:px-8 relative z-10">
          <div className="flex items-center gap-4 mb-2">
            <Link
              href="/"
              className="w-10 h-10 rounded-full flex items-center justify-center bg-white text-[var(--on-surface-variant)] hover:bg-[var(--primary)] hover:text-white transition-colors border border-[var(--outline-variant)]/10"
            >
              <ChevronLeft className="h-5 w-5 rotate-180 rtl:rotate-0" />
            </Link>
            <Heading level={2}>حسابي</Heading>
          </div>
          {session?.user && (
            <p className="text-[var(--outline)] text-sm font-medium pr-14">
              مرحباً، {session.user.name}
            </p>
          )}
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <aside className="lg:col-span-1">
            <div className="glass-card rounded-3xl p-5 shadow-sm sticky top-28">
              {/* User Info */}
              {session?.user && (
                <div className="flex items-center gap-4 p-4 mb-6 rounded-2xl bg-white border border-[var(--outline-variant)]/10">
                  <div className="w-12 h-12 rounded-full gradient-primary flex items-center justify-center text-white font-bold text-lg shadow-sm">
                    {session.user.name?.[0]?.toUpperCase() || "U"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-sm truncate text-[var(--on-surface)]">
                      {session.user.name}
                    </p>
                    <p className="text-xs text-[var(--outline)] font-medium truncate mt-0.5">
                      {session.user.email}
                    </p>
                  </div>
                </div>
              )}

              {/* Nav Links */}
              <nav className="space-y-2">
                {navItems.map((item) => {
                  const NavIcon = item.icon;
                  const active = isActive(item.href, item.exact);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all ${
                        active
                          ? "bg-[var(--primary)] text-white shadow-md shadow-[var(--primary)]/10"
                          : "text-[var(--on-surface-variant)] hover:bg-white hover:text-[var(--primary)] border border-transparent hover:border-[var(--outline-variant)]/20"
                      }`}
                    >
                      <NavIcon className="h-5 w-5" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>

              {/* Logout */}
              <div className="mt-6 pt-6 border-t border-[var(--outline-variant)]/10">
                <Button
                  variant="ghost"
                  className="w-full justify-start gap-3 text-[var(--error)] hover:text-white hover:bg-[var(--error)] rounded-xl py-6"
                  onClick={() => signOut({ callbackUrl: "/" })}
                >
                  <LogOut className="h-5 w-5" />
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
