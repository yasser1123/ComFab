"use client";

import { newsletterMessage, useNewsletter } from "@/hooks/use-newsletter";

/** "Tell me when it launches", on the page of a category that is coming soon. */
export function LaunchNotice({ categoryId }: { categoryId: string }) {
  const { status, subscribe } = useNewsletter(categoryId);

  return (
    <form onSubmit={subscribe}>
      <div className="flex gap-3">
        <input
          type="email"
          name="email"
          placeholder="بريدك الإلكتروني"
          aria-label="بريدك الإلكتروني"
          className="flex-1 rounded-xl border border-[var(--outline-variant)]/30 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
          required
        />
        <button
          type="submit"
          disabled={status === "sending"}
          className="px-5 py-2.5 rounded-xl bg-[var(--primary)] text-white text-sm font-bold hover:bg-[var(--primary-container)] transition-colors disabled:opacity-50"
        >
          إرسال
        </button>
      </div>
      <p role="status" className="text-xs mt-3 text-[var(--on-surface-variant)]">
        {newsletterMessage[status]}
      </p>
    </form>
  );
}
