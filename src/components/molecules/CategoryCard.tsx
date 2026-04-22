import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

/**
 * CategoryCard — Molecule
 *
 * Bento-style category card with emoji, hover lift, and status badge.
 * Migrated from storefront/CategoryCart.tsx → molecules/CategoryCard.tsx
 */

export interface CategoryCardProps {
  name: string;
  nameAr: string;
  slug: string;
  status: "active" | "under_development" | "inactive";
  imageUrl?: string | null;
  description?: string | null;
  descriptionAr?: string | null;
  comingSoonMessageAr?: string | null;
  productCount?: number;
  className?: string;
}

const categoryEmojis: Record<string, string> = {
  "burns-garments": "🔥",
  "cosmetic-surgery": "✨",
  liposuction: "💎",
  "varicose-veins": "🦵",
  "neck-holders": "🩹",
  "hernia-belts": "🏋️",
  "belly-belts": "🤰",
  "cream-products": "💊",
  "sports-therapy": "⚽",
  "diet-support": "🥗",
};

export function CategoryCard({
  name,
  nameAr,
  slug,
  status,
  descriptionAr,
  comingSoonMessageAr,
  productCount,
  className,
}: CategoryCardProps) {
  const t = useTranslations();
  const isActive = status === "active";
  const emoji = categoryEmojis[slug] ?? "🏥";

  const cardContent = (
    <div
      className={cn(
        "group relative overflow-hidden rounded-3xl bg-[var(--surface-container-lowest)] p-8 transition-all duration-300 shadow-sm",
        isActive
          ? "hover:shadow-purple hover:-translate-y-1 cursor-pointer"
          : "opacity-60 cursor-default",
        className
      )}
    >
      {isActive && (
        <div className="absolute top-0 end-0 w-20 h-20 bg-[var(--primary)]/5 rounded-bl-full" />
      )}

      <div className="text-5xl mb-5">{emoji}</div>
      <h3 className="text-lg font-bold mb-2 text-[var(--on-surface)]">{nameAr || name}</h3>

      {descriptionAr && (
        <p className="text-xs text-[var(--on-surface-variant)] line-clamp-2 mb-4 leading-relaxed">
          {descriptionAr}
        </p>
      )}

      {isActive ? (
        <div className="flex items-center justify-between">
          {productCount !== undefined && (
            <span className="text-xs text-[var(--outline)]">{productCount} منتج</span>
          )}
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--secondary)] group-hover:gap-2 transition-all">
            {t("common.viewAll")}
            <ArrowLeft className="h-4 w-4 rotate-180 rtl:rotate-0" />
          </span>
        </div>
      ) : (
        <div>
          <span className="badge-coming-soon">{t("common.comingSoon")}</span>
          {comingSoonMessageAr && (
            <p className="text-xs text-[var(--outline)] mt-2">{comingSoonMessageAr}</p>
          )}
        </div>
      )}
    </div>
  );

  if (isActive) {
    return <Link href={`/categories/${slug}`}>{cardContent}</Link>;
  }

  return cardContent;
}
