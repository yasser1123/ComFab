"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { newsletterMessage, useNewsletter } from "@/hooks/use-newsletter";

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
  const { status, subscribe } = useNewsletter();

  return (
    <form onSubmit={subscribe}>
      <div
        className={cn(
          "flex bg-white rounded-full p-1 shadow-sm focus-within:ring-2 ring-[var(--primary)]/20",
          className
        )}
      >
        <input
          type="email"
          name="email"
          required
          aria-label="البريد الإلكتروني"
          className="bg-transparent border-none focus:ring-0 text-sm flex-grow px-4 outline-none"
          placeholder={placeholder}
        />
        <button
          type="submit"
          disabled={status === "sending"}
          className="gradient-primary text-white p-2.5 rounded-full flex items-center justify-center hover:opacity-90 transition-opacity disabled:opacity-50"
          aria-label="اشترك"
        >
          →
        </button>
      </div>
      <p role="status" className="text-xs mt-2 text-[var(--on-surface-variant)]">
        {newsletterMessage[status]}
      </p>
    </form>
  );
}
