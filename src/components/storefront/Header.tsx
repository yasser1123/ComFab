"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { ShoppingCart, Search, User, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useCartStore } from "@/lib/stores/cart.store";

export function Header() {
  const t = useTranslations();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { totalItems, openDrawer } = useCartStore();

  const count = totalItems();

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
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
          <Link href="/" className="font-extrabold text-xl gradient-text tracking-tight">
            {t("common.appName")}
          </Link>
        </div>

        {/* Desktop Logo & Nav */}
        <div className="hidden md:flex items-center gap-8">
          <Link href="/" className="font-extrabold text-2xl gradient-text tracking-tight">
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
          <Button variant="ghost" size="icon" aria-label={t("common.search")}>
            <Search className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" asChild aria-label={t("common.account")}>
            <Link href="/auth/login">
              <User className="h-5 w-5" />
            </Link>
          </Button>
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
        </div>
      )}
    </header>
  );
}
