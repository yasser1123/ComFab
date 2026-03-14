import Link from "next/link";
import { useTranslations } from "next-intl";
import { ShoppingCart, Search, User, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Header() {
  const t = useTranslations();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Mobile Menu & Logo */}
        <div className="flex items-center gap-4 md:hidden">
          <Button variant="ghost" size="icon" aria-label="Menu">
            <Menu className="h-6 w-6" />
          </Button>
          <Link href="/" className="font-bold text-xl gradient-text">
            {t("common.appName")}
          </Link>
        </div>

        {/* Desktop Logo & Nav */}
        <div className="hidden md:flex items-center gap-8">
          <Link href="/" className="font-bold text-2xl gradient-text tracking-tight">
            {t("common.appName")}
          </Link>

          <nav className="flex items-center gap-6 text-sm font-medium">
            <Link href="/" className="transition-colors hover:text-primary">
              {t("common.home")}
            </Link>
            <Link href="/products" className="transition-colors hover:text-primary text-muted-foreground">
              {t("common.products")}
            </Link>
            <Link href="/categories" className="transition-colors hover:text-primary text-muted-foreground">
              {t("common.categories")}
            </Link>
            <Link href="/success-stories" className="transition-colors hover:text-primary text-muted-foreground">
              {t("successStories.title")}
            </Link>
          </nav>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" aria-label={t("common.search")}>
            <Search className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" asChild aria-label={t("common.account")}>
            <Link href="/auth/login">
              <User className="h-5 w-5" />
            </Link>
          </Button>
          <Button variant="ghost" size="icon" className="relative group" asChild aria-label={t("common.cart")}>
            <Link href="/cart">
              <ShoppingCart className="h-5 w-5 group-hover:text-primary transition-colors" />
              <span className="absolute top-1 end-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white shadow-sm ring-2 ring-background">
                0
              </span>
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
