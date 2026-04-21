import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * StoryCard — Molecule
 *
 * Success story preview card with image and excerpt.
 */

export interface StoryCardProps {
  id: string;
  title: string;
  excerpt: string;
  imageUrl?: string | null;
  author?: string;
  className?: string;
}

export function StoryCard({
  id,
  title,
  excerpt,
  imageUrl,
  author,
  className,
}: StoryCardProps) {
  return (
    <Link
      href={`/success-stories/${id}`}
      className={cn(
        "group block bg-[var(--surface-container-lowest)] rounded-3xl shadow-sm overflow-hidden hover:shadow-purple transition-all duration-300 hover:-translate-y-1",
        className
      )}
    >
      {imageUrl && (
        <div className="relative h-48 overflow-hidden">
          <Image
            src={imageUrl}
            alt={title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
        </div>
      )}
      <div className="p-6">
        <h4 className="font-headline font-bold text-[var(--on-surface)] mb-2 line-clamp-2 group-hover:text-[var(--primary)] transition-colors">
          {title}
        </h4>
        <p className="text-sm text-[var(--on-surface-variant)] line-clamp-3 leading-relaxed mb-3">
          {excerpt}
        </p>
        {author && (
          <p className="text-xs font-bold text-[var(--primary)]">{author}</p>
        )}
      </div>
    </Link>
  );
}
