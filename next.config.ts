import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

/**
 * Content Security Policy.
 *
 * Shipped as `Content-Security-Policy-Report-Only` deliberately. An enforcing
 * CSP that is even slightly wrong takes the site down, and this policy has not
 * yet been observed against real traffic. Report-only lets violations show up
 * in the browser console (and at a report endpoint, once one exists) without
 * breaking anything.
 *
 * TO ENFORCE: watch the console across the storefront, checkout, and the admin
 * upload widget, fold in whatever legitimately reports, then rename the header
 * to `Content-Security-Policy`.
 *
 * `script-src` still needs 'unsafe-inline' because Next injects inline
 * bootstrap and hydration scripts. Removing it requires per-request nonces
 * generated in src/proxy.ts and threaded through the header, which is a
 * separate change — and one that only pays off once the policy is enforcing.
 */
function buildCsp(): string {
  return [
    "default-src 'self'",
    // 'unsafe-eval' is required by Turbopack in development only.
    process.env.NODE_ENV === "development"
      ? "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://upload-widget.cloudinary.com https://widget.cloudinary.com"
      : "script-src 'self' 'unsafe-inline' https://upload-widget.cloudinary.com https://widget.cloudinary.com",
    "style-src 'self' 'unsafe-inline'",
    // next/font self-hosts, so no external font origin is needed.
    "font-src 'self' data:",
    "img-src 'self' data: blob: https://res.cloudinary.com https://images.unsplash.com https://i.ytimg.com https://lh3.googleusercontent.com",
    "media-src 'self' https://res.cloudinary.com",
    "connect-src 'self' https://api.cloudinary.com https://res.cloudinary.com",
    // The Cloudinary upload widget and YouTube embeds render in iframes.
    "frame-src 'self' https://upload-widget.cloudinary.com https://widget.cloudinary.com https://www.youtube.com https://www.youtube-nocookie.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
  ].join("; ");
}

const nextConfig: NextConfig = {
  // Development only, but a committed wildcard is a wildcard. Restricted to
  // loopback; add a specific LAN address here when testing from a phone.
  allowedDevOrigins: ["localhost", "127.0.0.1"],
  poweredByHeader: false,

  images: {
    // Every host listed here can be fetched and re-served through the image
    // optimiser, so the list is an allowlist and is kept to hosts actually in
    // use: Cloudinary (uploads), Unsplash (seed data), YouTube (video
    // thumbnails), Google (OAuth avatars).
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "i.ytimg.com",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
    ],
  },

  // Security headers for production
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            // Force HTTPS for two years including subdomains. Vercel serves
            // HTTPS only, so there is no plain-HTTP origin to lock out.
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            // Report-only for now: see the comment on buildCsp() below.
            key: "Content-Security-Policy-Report-Only",
            value: buildCsp(),
          },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
