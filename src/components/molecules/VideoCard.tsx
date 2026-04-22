import Link from "next/link";
import Image from "next/image";
import { Play } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * VideoCard — Molecule
 *
 * Educational video thumbnail card with play overlay and duration.
 */

export interface VideoCardProps {
  id: string;
  title: string;
  thumbnailUrl?: string | null;
  duration?: string;
  className?: string;
}

export function VideoCard({
  id,
  title,
  thumbnailUrl,
  duration,
  className,
}: VideoCardProps) {
  return (
    <Link
      href={`/videos/${id}`}
      className={cn(
        "group block bg-[var(--surface-container-lowest)] rounded-3xl shadow-sm overflow-hidden hover:shadow-purple transition-all duration-300 hover:-translate-y-1",
        className
      )}
    >
      <div className="relative h-48 bg-[var(--surface-container)] overflow-hidden">
        {thumbnailUrl ? (
          <Image
            src={thumbnailUrl}
            alt={title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Play className="h-8 w-8 text-[var(--outline)]" />
          </div>
        )}

        {/* Play overlay */}
        <div className="absolute inset-0 flex items-center justify-center bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="w-14 h-14 rounded-full bg-white/90 backdrop-blur flex items-center justify-center shadow-lg">
            <Play className="h-6 w-6 text-[var(--primary)] ms-0.5" fill="currentColor" />
          </div>
        </div>

        {duration && (
          <span className="absolute bottom-3 end-3 bg-black/70 text-white text-xs font-bold px-2 py-1 rounded-lg">
            {duration}
          </span>
        )}
      </div>
      <div className="p-5">
        <h4 className="font-headline font-bold text-sm text-[var(--on-surface)] line-clamp-2 group-hover:text-[var(--primary)] transition-colors">
          {title}
        </h4>
      </div>
    </Link>
  );
}
