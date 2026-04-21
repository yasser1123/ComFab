"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * NewsletterInput — Molecule
 *
 * Email input inside pill container + submit arrow button.
 * Matches the Footer pattern across all Stitch designs.
 */

export interface NewsletterInputProps {
  placeholder?: string;
  className?: string;
}

export function NewsletterInput({
  placeholder = "email@example.com",
  className,
}: NewsletterInputProps) {
  return (
    <div
      className={cn(
        "flex bg-white rounded-full p-1 shadow-sm focus-within:ring-2 ring-[var(--primary)]/20",
        className
      )}
    >
      <input
        type="email"
        className="bg-transparent border-none focus:ring-0 text-sm flex-grow px-4 outline-none"
        placeholder={placeholder}
      />
      <button
        type="submit"
        className="gradient-primary text-white p-2.5 rounded-full flex items-center justify-center hover:opacity-90 transition-opacity"
        aria-label="Subscribe"
      >
        →
      </button>
    </div>
  );
}
