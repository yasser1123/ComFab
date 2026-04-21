import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Button } from "@/components/atoms/Button";

/**
 * HeroSection — Organism
 *
 * Full-width hero with background blobs, editorial headline, and glass overlay.
 * Matches Homepage.html Stitch hero pattern.
 */

export interface HeroSectionProps {
  badgeText?: string;
  headlineStart: string;
  headlineAccent: string;
  headlineEnd?: string;
  subtitle: string;
  primaryCta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  imageUrl?: string;
  stats?: { value: string; label: string }[];
  className?: string;
}

export function HeroSection({
  badgeText,
  headlineStart,
  headlineAccent,
  headlineEnd,
  subtitle,
  primaryCta,
  secondaryCta,
  imageUrl = "https://lh3.googleusercontent.com/aida-public/AB6AXuBXh3t15g-GlFfqo6zRz7jaJd0aT5qP0RWeB2W1rpEGEHSlxaNGyMGZGeLbtomWuUIhJcNUGPimnmliD-w4R2BopaR1D61SNtlYA7r4FRWYCdny4l_IeeBOcEct0_YNrnrdPIlotqNbpHorB5ks0O_1PyWcb6sKRvgkpCM5tNfhgjRWNaHVnu5R1SMJ6YkoCr5bRhU2NSLkUHCBwLzoQe-rUkXlRqQHMtC_fL-_LJrqMIzVzm1gGr4gdO8Wugagl8RNdbpSFIcvybsQ",
  className,
}: HeroSectionProps) {
  return (
    <section className={cn("relative min-h-[90vh] md:min-h-[921px] flex items-first px-4 md:px-8 lg:px-24 overflow-hidden", className)}>
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-[var(--primary)]/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[400px] h-[400px] bg-[var(--secondary)]/10 rounded-full blur-[100px]" />
        <Image
          src={imageUrl}
          alt="Hero background"
          fill
          priority
          className="object-cover opacity-40 mix-blend-multiply grayscale"
          sizes="100vw"
        />
      </div>

      <div className="relative z-10 max-w-4xl space-y-8 mt-16 md:mt-24">
        {badgeText && (
          <div className="inline-flex items-center gap-2 bg-[var(--secondary)]/10 border border-[var(--secondary)]/20 px-4 py-1.5 rounded-full">
            <span className="w-2 h-2 rounded-full bg-[var(--secondary)] animate-pulse" />
            <span className="text-[var(--secondary)] font-label text-xs font-bold tracking-widest uppercase truncate max-w-full">
              {badgeText}
            </span>
          </div>
        )}

        <h1 className="font-headline text-5xl md:text-8xl font-extrabold tracking-tighter leading-[1.1] md:leading-[0.9] text-[var(--on-surface)]">
          {headlineStart}{" "}
          <span className="text-[var(--primary)] italic font-light">{headlineAccent}</span>
          {headlineEnd && <><br />{headlineEnd}</>}
        </h1>

        <p className="font-body text-xl md:text-2xl text-[var(--on-surface-variant)] max-w-xl leading-relaxed">
          {subtitle}
        </p>

        <div className="flex flex-wrap gap-4 pt-4">
          <Button size="xl" className="bg-gradient-to-r from-[var(--primary)] to-[var(--primary-container)] text-white px-10 py-5 rounded-full font-bold text-lg shadow-xl shadow-[var(--primary)]/20 hover:scale-95 transition-transform" asChild>
            <a href={primaryCta.href}>{primaryCta.label}</a>
          </Button>

          {secondaryCta && (
            <Button variant="outline" size="xl" className="glass-card px-10 py-5 rounded-full font-bold text-lg text-[var(--primary)] border border-[var(--primary)]/20 hover:bg-white/60 transition-colors" asChild>
              <a href={secondaryCta.href}>{secondaryCta.label}</a>
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
