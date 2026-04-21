import Link from "next/link";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

/**
 * NavItem — Molecule
 *
 * Navigation link with icon and active state.
 * Used in both the storefront navbar and admin sidebar.
 */

export interface NavItemProps {
  href: string;
  label: string;
  icon?: LucideIcon;
  isActive?: boolean;
  /** Sidebar mode adds icon + translate-x hover. */
  variant?: "topbar" | "sidebar";
  onClick?: () => void;
  className?: string;
}

export function NavItem({
  href,
  label,
  icon: Icon,
  isActive = false,
  variant = "topbar",
  onClick,
  className,
}: NavItemProps) {
  if (variant === "sidebar") {
    return (
      <Link
        href={href}
        onClick={onClick}
        className={cn(
          "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200",
          isActive
            ? "text-[var(--primary)] bg-[var(--surface-container-lowest)] shadow-sm font-semibold"
            : "text-[var(--outline)] hover:text-[var(--primary)] hover:translate-x-1",
          className
        )}
      >
        {Icon && <Icon className="h-4 w-4" />}
        <span className="text-sm font-medium">{label}</span>
      </Link>
    );
  }

  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "px-3 py-2 rounded-lg transition-colors text-sm font-medium",
        isActive
          ? "text-[var(--primary)] font-bold border-b-2 border-[var(--secondary)]"
          : "text-[var(--on-surface-variant)] hover:text-[var(--secondary)]",
        className
      )}
    >
      {label}
    </Link>
  );
}
