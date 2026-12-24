"use client";

import { useState, type FormEvent } from "react";

export type NewsletterStatus = "idle" | "sending" | "done" | "failed";

/** What to tell the visitor for each outcome. */
export const newsletterMessage: Record<NewsletterStatus, string> = {
  idle: "",
  sending: "",
  done: "تم تسجيل بريدك. شكراً لك",
  failed: "تعذر التسجيل. راجع البريد وحاول مرة أخرى",
};

/**
 * Send a form with an `email` field to the newsletter endpoint.
 *
 * The footer's box was not in a form, so its button did nothing. The "tell me
 * when it launches" form posted form data to an endpoint that reads JSON, and
 * landed the visitor on a page showing an error in JSON.
 */
export function useNewsletter(categoryId?: string) {
  const [status, setStatus] = useState<NewsletterStatus>("idle");

  const subscribe = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const email = new FormData(form).get("email");

    setStatus("sending");
    const response = await fetch("/api/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, categoryId }),
    }).catch(() => null);

    if (response?.ok) form.reset();
    setStatus(response?.ok ? "done" : "failed");
  };

  return { status, subscribe };
}
