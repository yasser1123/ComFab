import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";

interface CategoryCardProps {
  name: string;
  nameAr: string;
  slug: string;
  status: "active" | "under_development" | "inactive";
  imageUrl?: string | null;
  description?: string | null;
  descriptionAr?: string | null;
  comingSoonMessageAr?: string | null;
  productCount?: number;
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

const categoryColors: Record<string, string> = {
  "burns-garments": "from-orange-50 to-amber-50 border-orange-100",
  "cosmetic-surgery": "from-pink-50 to-rose-50 border-pink-100",
  liposuction: "from-blue-50 to-cyan-50 border-blue-100",
  "varicose-veins": "from-teal-50 to-emerald-50 border-teal-100",
  "neck-holders": "from-violet-50 to-purple-50 border-violet-100",
  "hernia-belts": "from-slate-50 to-gray-50 border-slate-100",
  "belly-belts": "from-rose-50 to-pink-50 border-rose-100",
  "cream-products": "from-lime-50 to-green-50 border-lime-100",
  "sports-therapy": "from-sky-50 to-blue-50 border-sky-100",
  "diet-support": "from-emerald-50 to-teal-50 border-emerald-100",
};

export function CategoryCard({
  name,
  nameAr,
  slug,
  status,
  descriptionAr,
  comingSoonMessageAr,
  productCount,
}: CategoryCardProps) {
  const t = useTranslations();
  const isActive = status === "active";
  const emoji = categoryEmojis[slug] ?? "🏥";
  const colorClass = categoryColors[slug] ?? "from-slate-50 to-gray-50 border-slate-100";

  const cardContent = (
    <div
      className={`group relative overflow-hidden rounded-2xl border bg-gradient-to-br p-8 transition-all duration-300 ${colorClass} ${
        isActive
          ? "hover:shadow-lg hover:-translate-y-1 hover:shadow-[#32b0b0]/10 cursor-pointer"
          : "opacity-60 cursor-default"
      }`}
    >
      {isActive && (
        <div className="absolute top-0 end-0 w-20 h-20 gradient-primary opacity-5 rounded-bl-full" />
      )}

      <div className="text-5xl mb-5">{emoji}</div>
      <h3 className="text-lg font-bold mb-2 text-slate-800">{nameAr || name}</h3>

      {descriptionAr && (
        <p className="text-xs text-slate-500 line-clamp-2 mb-4 leading-relaxed">{descriptionAr}</p>
      )}

      {isActive ? (
        <div className="flex items-center justify-between">
          {productCount !== undefined && (
            <span className="text-xs text-slate-400">{productCount} منتج</span>
          )}
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#1e9090] group-hover:gap-2 transition-all">
            {t("common.viewAll")}
            <ArrowLeft className="h-4 w-4 rotate-180 rtl:rotate-0" />
          </span>
        </div>
      ) : (
        <div>
          <span className="badge-coming-soon">{t("common.comingSoon")}</span>
          {comingSoonMessageAr && (
            <p className="text-xs text-slate-400 mt-2">{comingSoonMessageAr}</p>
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
