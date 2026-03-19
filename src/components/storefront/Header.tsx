"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  ShoppingCart,
  Search,
  User,
  Menu,
  X,
  Heart,
  LogOut,
  Package,
  MapPin,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useRef, useEffect } from "react";
import { useCartStore } from "@/lib/stores/cart.store";
import { useSession, signOut } from "next-auth/react";

export function Header() {
  const t = useTranslations();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const { totalItems, openDrawer } = useCartStore();
  const { data: session } = useSession();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const count = totalItems();

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navLinks = [
    { href: "/", label: t("common.home") },
    { href: "/products", label: t("common.products") },
    { href: "/categories", label: t("common.categories") },
    { href: "/success-stories", label: t("successStories.title") },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#32b0b0]/15 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 shadow-sm">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Mobile Menu Toggle + Logo */}
        <div className="flex items-center gap-3 md:hidden">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Menu"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </Button>
          <Link
            href="/"
            className="font-extrabold text-xl gradient-text tracking-tight"
          >
            {t("common.appName")}
          </Link>
        </div>

        {/* Desktop Logo & Nav */}
        <div className="hidden md:flex items-center gap-8">
          <Link
            href="/"
            className="font-extrabold text-2xl gradient-text tracking-tight"
          >
            {t("common.appName")}
          </Link>

          <nav className="flex items-center gap-1 text-sm font-medium">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="px-3 py-2 rounded-lg transition-colors hover:bg-[#32b0b0]/8 hover:text-[#1e9090] text-slate-600"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("common.search")}
          >
            <Search className="h-5 w-5" />
          </Button>

          {/* Wishlist */}
          {session?.user && (
            <Button variant="ghost" size="icon" asChild aria-label="المفضلة">
              <Link href="/account/wishlist">
                <Heart className="h-5 w-5" />
              </Link>
            </Button>
          )}

          {/* User / Account */}
          {session?.user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg hover:bg-slate-50 transition-colors"
              >
                <div className="w-7 h-7 rounded-full gradient-primary flex items-center justify-center text-white text-xs font-bold">
                  {session.user.name?.[0]?.toUpperCase() || "U"}
                </div>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-slate-400 transition-transform hidden sm:block ${
                    dropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* Dropdown */}
              {dropdownOpen && (
                <div className="absolute end-0 top-full mt-2 w-56 bg-white rounded-xl border border-slate-100 shadow-lg py-2 z-50">
                  {/* User Info */}
                  <div className="px-4 py-2 border-b border-slate-50">
                    <p className="font-semibold text-sm truncate">
                      {session.user.name}
                    </p>
                    <p className="text-xs text-slate-400 truncate">
                      {session.user.email}
                    </p>
                  </div>

                  <div className="py-1">
                    <Link
                      href="/account"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-[#1e9090] transition-colors"
                    >
                      <User className="h-4 w-4" />
                      الملف الشخصي
                    </Link>
                    <Link
                      href="/account/orders"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-[#1e9090] transition-colors"
                    >
                      <Package className="h-4 w-4" />
                      طلباتي
                    </Link>
                    <Link
                      href="/account/addresses"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-[#1e9090] transition-colors"
                    >
                      <MapPin className="h-4 w-4" />
                      عناوين الشحن
                    </Link>
                    <Link
                      href="/account/wishlist"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-[#1e9090] transition-colors"
                    >
                      <Heart className="h-4 w-4" />
                      المفضلة
                    </Link>
                  </div>

                  <div className="border-t border-slate-50 py-1">
                    <button
                      onClick={() => {
                        setDropdownOpen(false);
                        signOut({ callbackUrl: "/" });
                      }}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors w-full"
                    >
                      <LogOut className="h-4 w-4" />
                      تسجيل الخروج
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Button
              variant="ghost"
              size="icon"
              asChild
              aria-label={t("common.account")}
            >
              <Link href="/auth/login">
                <User className="h-5 w-5" />
              </Link>
            </Button>
          )}

          {/* Cart */}
          <Button
            variant="ghost"
            size="icon"
            className="relative"
            aria-label={t("common.cart")}
            onClick={openDrawer}
          >
            <ShoppingCart className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute top-1.5 end-1.5 flex h-4 w-4 items-center justify-center rounded-full gradient-primary text-[10px] font-bold text-white ring-2 ring-white">
                {count > 9 ? "9+" : count}
              </span>
            )}
          </Button>
        </div>
      </div>

      {/* Mobile Nav Dropdown */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#32b0b0]/15 bg-white/98 px-4 py-3 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="flex items-center px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-[#32b0b0]/8 hover:text-[#1e9090] transition-colors"
            >
              {link.label}
            </Link>
          ))}

          {/* Mobile account links */}
          {session?.user ? (
            <>
              <div className="h-px bg-slate-100 my-2" />
              <Link
                href="/account"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-[#32b0b0]/8"
              >
                <User className="h-4 w-4" />
                حسابي
              </Link>
              <Link
                href="/account/orders"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-[#32b0b0]/8"
              >
                <Package className="h-4 w-4" />
                طلباتي
              </Link>
              <button
                onClick={() => {
                  setMobileOpen(false);
                  signOut({ callbackUrl: "/" });
                }}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 w-full"
              >
                <LogOut className="h-4 w-4" />
                تسجيل الخروج
              </button>
            </>
          ) : (
            <>
              <div className="h-px bg-slate-100 my-2" />
              <Link
                href="/auth/login"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-[#32b0b0] hover:bg-[#32b0b0]/8"
              >
                <User className="h-4 w-4" />
                تسجيل الدخول
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
