import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

/**
 * Content Security Policy.
 *
 * Enforced. The browser tests open every page of the shop and the admin panel, and
 * fail if one of them does something this policy forbids, so a new script, font
 * or picture host has to be added here first.
 *
 * `script-src` still needs 'unsafe-inline' because Next injects inline
 * bootstrap and hydration scripts. Removing it requires per-request nonces
 * generated in src/proxy.ts and threaded through the header, which is a
 * separate change.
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
    // use: Cloudinary (uploads), YouTube (video thumbnails),
    // Google (OAuth avatars), and Unsplash, which products from an earlier demo
    // catalogue still point at. Take it out when they have pictures of their own.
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
            key: "Content-Security-Policy",
            value: buildCsp(),
          },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
