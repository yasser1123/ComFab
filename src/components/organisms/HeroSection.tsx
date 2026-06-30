import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * HeroSection — Organism
 *
 * Full 100vh hero. Hero image rendered inside a padded container with rounded
 * corners. Text + CTAs are grouped in a glassmorphism card over the image.
 * No badge text, no stats row.
 */

export interface HeroSectionProps {
  headlineStart: string;
  headlineAccent: string;
  headlineEnd?: string;
  subtitle: string;
  primaryCta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  className?: string;
}

export function HeroSection({
  headlineStart,
  headlineAccent,
  headlineEnd,
  subtitle,
  primaryCta,
  secondaryCta,
  className,
}: HeroSectionProps) {
  return (
    <section
      className={cn(
        "relative h-screen min-h-[600px] flex items-center px-4 md:px-8 lg:px-12",
        className
      )}
    >
      {/* Subtle ethereal drift blobs behind everything */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-5%] end-[-5%] w-[500px] h-[500px] bg-[var(--primary)]/8 rounded-full blur-[100px] animate-gentle-drift" />
        <div className="absolute bottom-[-5%] start-[-5%] w-[350px] h-[350px] bg-[var(--secondary)]/8 rounded-full blur-[80px] animate-gentle-drift-reverse" />
      </div>

      {/* Hero image — with margins and rounded corners */}
      <div className="absolute inset-4 md:inset-6 lg:inset-8 z-0 rounded-3xl overflow-hidden">
        <Image
          src="/hero_section.png"
          alt="ComFab - ملابس طبية ضاغطة"
          fill
          priority
          className="object-cover object-center"
          sizes="(max-width: 768px) 100vw, 100vw"
        />
        {/* Light overlay — reduced opacity so image is clear */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-black/10" />
      </div>

      {/* Content Card — glassmorphism box grouped over the image */}
      <div className="relative z-10 w-full flex items-end md:items-center h-full pb-10 md:pb-0">
        <div
          className="
            max-w-xl w-full ms-4 md:ms-12 lg:ms-16
            backdrop-blur-md bg-white/10
            border border-white/20
            rounded-3xl p-8 md:p-10
            shadow-2xl
          "
        >
          {/* Editorial Headline */}
          <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.15] text-white mb-4">
            {headlineStart}{" "}
            <span className="text-[var(--secondary)] italic font-light">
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
          <p className="text-white/80 text-base md:text-lg leading-relaxed mb-8 max-w-sm">
            {subtitle}
          </p>

          {/* CTAs */}
          <div className="flex flex-wrap gap-3">
            <Link
              href={primaryCta.href}
              className="
                inline-flex items-center justify-center
                bg-[var(--primary)] hover:bg-[var(--primary-container)]
                text-white font-bold text-sm md:text-base
                px-7 py-3.5 rounded-full
                shadow-lg shadow-[var(--primary)]/30
                transition-all duration-200 hover:scale-[0.98]
              "
            >
              {primaryCta.label}
            </Link>

            {secondaryCta && (
              <Link
                href={secondaryCta.href}
                className="
                  inline-flex items-center justify-center
                  bg-white/15 hover:bg-white/25
                  text-white font-semibold text-sm md:text-base
                  px-7 py-3.5 rounded-full
                  border border-white/30
                  transition-all duration-200
                "
              >
                {secondaryCta.label}
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
