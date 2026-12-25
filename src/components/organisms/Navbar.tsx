"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import type { LucideIcon } from "lucide-react";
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
  PlayCircle,
} from "lucide-react";
import { Button } from "@/components/atoms/Button";
import { useState, useRef, useEffect } from "react";
import { useCartStore } from "@/lib/stores/cart.store";
import { useSession, signOut } from "next-auth/react";

/**
 * Navbar — Organism
 *
 * Glassmorphism top navigation bar.
 * Migrated from storefront/Header.tsx with Clinical Ethereal tokens.
 */
export function Navbar() {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const { items, openDrawer } = useCartStore();
  const { data: session } = useSession();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setMobileSearchOpen(false);
    }
  };

  // From `items`, not from totalItems(): that reads the live store, which already
  // has the cart from localStorage while React is still matching this bar with the
  // server's HTML, where the cart is always empty.
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navLinks: { href: string; label: string; icon?: LucideIcon }[] = [
    { href: "/", label: "الرئيسية" },
    { href: "/products", label: "المنتجات" },
    { href: "/categories", label: "الأقسام" },
    { href: "/success-stories", label: "قصص النجاح" },
    { href: "/videos", label: "المقاطع التعليمية", icon: PlayCircle },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-white/70 backdrop-blur-xl shadow-[0_40px_60px_-15px_rgba(0,0,0,0.06)]" dir="rtl">
      <div className="container mx-auto flex h-16 items-center justify-around px-4 md:px-8">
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
          <Link href="/" className="text-xl font-black tracking-tighter text-[var(--primary)]">
            <Image src="/Logo.png" alt="Logo" width={80} height={80} />
          </Link>
        </div>

        {/* Desktop Logo & Nav */}
        <div className="hidden md:flex items-center gap-12">
          <Link href="/" className="text-2xl font-black tracking-tighter text-[var(--primary)] shrink-0">
            <Image src="/Logo.png" alt="Logo" width={80} height={80} />
          </Link>
          <nav className="flex items-center gap-8 text-sm font-medium">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="flex items-center gap-1.5 py-1 transition-colors hover:text-[var(--secondary)] text-[var(--on-surface-variant)] border-b-2 border-transparent hover:border-[var(--secondary)]"
              >
                {link.icon && <link.icon className="h-3.5 w-3.5" />}
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Search (desktop) */}
          <form onSubmit={handleSearch} className="hidden lg:block">
            <div className="flex items-center bg-[var(--surface-container-high)] rounded-full px-4 py-2 focus-within:ring-2 focus-within:ring-[var(--primary)]/20 transition-all">
              <Search className="flex-shrink-0 text-[var(--outline)] me-2 h-4 w-4" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث عن منتج..."
                className="bg-transparent border-none focus:ring-0 text-sm w-40 font-[var(--font-sans)] outline-none placeholder:text-[var(--outline-variant)]"
              />
            </div>
          </form>

          <Button variant="ghost" size="icon" aria-label="بحث" className="lg:hidden" onClick={() => setMobileSearchOpen(!mobileSearchOpen)}>
            <Search className="h-5 w-5 text-[var(--on-surface-variant)]" />
          </Button>

          {/* Wishlist */}
          {session?.user && (
            <Button variant="ghost" size="icon" asChild aria-label="المفضلة">
              <Link href="/account/wishlist">
                <Heart className="h-5 w-5 text-[var(--on-surface-variant)]" />
              </Link>
            </Button>
          )}

          {/* User / Account */}
          {session?.user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-1.5 px-2 py-1.5 rounded-full hover:bg-[var(--primary-fixed)]/40 transition-colors"
              >
                <div className="w-8 h-8 rounded-full overflow-hidden ring-2 ring-[var(--outline-variant)]/40">
                  {session.user.image && !avatarError ? (
                    <Image
                      src={session.user.image}
                      className="w-full h-full object-cover rounded-full"
                      alt={session.user.name || "user"}
                      width={32}
                      height={32}
                      unoptimized
                      onError={() => setAvatarError(true)}
                    />
                  ) : (
                    <div className="w-full h-full gradient-primary flex items-center justify-center text-white text-xs font-bold">
                      {session.user.name?.[0]?.toUpperCase() || "U"}
                    </div>
                  )}
                </div>
                <ChevronDown className={`h-3.5 w-3.5 text-[var(--outline)] transition-transform hidden sm:block ${dropdownOpen ? "rotate-180" : ""}`} />
              </button>

              {dropdownOpen && (
                <div className="absolute end-0 top-full mt-2 w-56 bg-white/90 backdrop-blur-xl rounded-2xl shadow-ambient py-2 z-50">
                  <div className="px-4 py-3">
                    <p className="font-bold text-sm text-[var(--on-surface)] truncate">{session.user.name}</p>
                    <p className="text-xs text-[var(--outline)] truncate">{session.user.email}</p>
                  </div>
                  <div className="py-1">
                    {[
                      { href: "/account", icon: User, label: "الملف الشخصي" },
                      { href: "/account/orders", icon: Package, label: "طلباتي" },
                      { href: "/account/addresses", icon: MapPin, label: "عناوين الشحن" },
                      { href: "/account/wishlist", icon: Heart, label: "المفضلة" },
                    ].map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-[var(--on-surface-variant)] hover:bg-[var(--surface-container-low)] hover:text-[var(--primary)] transition-colors"
                      >
                        <item.icon className="h-4 w-4" />
                        {item.label}
                      </Link>
                    ))}
                  </div>
                  <div className="py-1">
                    <button
                      onClick={() => { setDropdownOpen(false); signOut({ callbackUrl: "/" }); }}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-[var(--error)] hover:bg-[var(--error-container)]/30 transition-colors w-full"
                    >
                      <LogOut className="h-4 w-4" />
                      تسجيل الخروج
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Button variant="ghost" size="icon" asChild aria-label="حسابي" className="text-[var(--on-surface-variant)] hover:text-[var(--primary)]">
              <Link href="/auth/login"><User className="h-5 w-5" /></Link>
            </Button>
          )}

          {/* Cart */}
          <Button
            variant="ghost"
            size="icon"
            className="relative text-[var(--on-surface-variant)] hover:text-[var(--primary)]"
            aria-label="سلة التسوق"
            onClick={openDrawer}
          >
            <ShoppingCart className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute top-1.5 end-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--secondary)] text-[10px] font-bold text-white ring-2 ring-white">
                {count > 9 ? "9+" : count}
              </span>
            )}
          </Button>
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <div className="md:hidden bg-white/95 backdrop-blur-xl px-4 py-3 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-[var(--on-surface-variant)] hover:bg-[var(--surface-container-low)] hover:text-[var(--primary)] transition-colors"
            >
              {link.icon && <link.icon className="h-4 w-4" />}
              {link.label}
            </Link>
          ))}
          {session?.user ? (
            <>
              <div className="h-px bg-[var(--surface-container-low)] my-2" />
              <Link href="/account" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-[var(--on-surface-variant)] hover:bg-[var(--surface-container-low)]">
                <User className="h-4 w-4" /> حسابي
              </Link>
              <button
                onClick={() => { setMobileOpen(false); signOut({ callbackUrl: "/" }); }}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-[var(--error)] hover:bg-[var(--error-container)]/30 w-full"
              >
                <LogOut className="h-4 w-4" /> تسجيل الخروج
              </button>
            </>
          ) : (
            <>
              <div className="h-px bg-[var(--surface-container-low)] my-2" />
              <Link href="/auth/login" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-[var(--primary)] hover:bg-[var(--primary-fixed)]/30">
                <User className="h-4 w-4" /> تسجيل الدخول
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
