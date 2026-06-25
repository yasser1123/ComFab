import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Button } from "@/components/atoms/Button";

/**
 * HeroSection — Organism
 *
 * Full-width hero with hero_section.png background, editorial headline, and glass overlay.
 * Matches Homepage.html Stitch hero pattern with Clinical Ethereal design tokens.
 */

export interface HeroSectionProps {
  badgeText?: string;
  headlineStart: string;
  headlineAccent: string;
  headlineEnd?: string;
  subtitle: string;
  primaryCta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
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
  stats,
  className,
}: HeroSectionProps) {
  return (
    <section
      className={cn(
        "relative min-h-[90vh] md:min-h-[921px] flex items-center px-4 md:px-8 lg:px-24 overflow-hidden",
        className
      )}
    >
      {/* Background Layer */}
      <div className="absolute inset-0 z-0">
        {/* Ethereal Drift Blobs */}
        <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-[var(--primary)]/10 rounded-full blur-[120px] animate-gentle-drift pointer-events-none" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[400px] h-[400px] bg-[var(--secondary)]/10 rounded-full blur-[100px] animate-gentle-drift-reverse pointer-events-none" />
        {/* Hero Image */}
        <Image
          src="/hero_section.png"
          alt="ComFab Medical Garments"
          fill
          priority
          className="object-cover opacity-40 mix-blend-multiply"
          sizes="100vw"
        />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-4xl space-y-8">
        {/* Badge */}
        {badgeText && (
          <div className="inline-flex items-center gap-2 bg-[var(--secondary)]/10 border border-[var(--secondary)]/20 px-4 py-1.5 rounded-full">
            <span className="w-2 h-2 rounded-full bg-[var(--secondary)] animate-pulse" />
            <span className="text-[var(--secondary)] text-xs font-bold tracking-widest uppercase">
              {badgeText}
            </span>
          </div>
        )}

        {/* Editorial Headline */}
        <h1 className="font-headline text-5xl md:text-8xl font-extrabold tracking-tighter leading-[1.1] md:leading-[0.9] text-[var(--on-surface)]">
          {headlineStart}{" "}
          <span className="text-[var(--primary)] italic font-light">
            {headlineAccent}
          </span>
          {headlineEnd && (
            <>
              <br />
              {headlineEnd}
            </>
          )}
        </h1>

        {/* Subtitle */}
        <p className="font-body text-xl text-[var(--on-surface-variant)] max-w-xl leading-relaxed">
          {subtitle}
        </p>

        {/* CTAs */}
        <div className="flex flex-wrap gap-4 pt-4">
          <Button
            size="xl"
            className="bg-gradient-to-r from-[var(--primary)] to-[var(--primary-container)] text-white px-10 py-5 rounded-full font-bold text-lg shadow-xl shadow-[var(--primary)]/20 hover:scale-[0.97] transition-transform"
            asChild
          >
            <a href={primaryCta.href}>{primaryCta.label}</a>
          </Button>

          {secondaryCta && (
            <Button
              variant="outline"
              size="xl"
              className="glass-card px-10 py-5 rounded-full font-bold text-lg text-[var(--primary)] border border-[var(--primary)]/20 hover:bg-white/60 transition-colors"
              asChild
            >
              <a href={secondaryCta.href}>{secondaryCta.label}</a>
            </Button>
          )}
        </div>

        {/* Stats Row */}
        {stats && stats.length > 0 && (
          <div className="flex flex-wrap gap-8 pt-8">
            {stats.map((stat, i) => (
              <div key={i} className="text-center">
                <span className="block text-3xl md:text-4xl font-headline font-black text-[var(--secondary)] italic">
                  {stat.value}
                </span>
                <span className="text-sm text-[var(--on-surface-variant)] font-medium mt-1 block">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
