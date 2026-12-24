/**
 * Where to go after signing in.
 *
 * `src/proxy.ts` sends a signed-out shopper from /checkout to the sign-in page
 * with `?callbackUrl=/checkout`. Only a path on this site is accepted: anything
 * else would let a crafted link use our sign-in page to forward people to
 * another site.
 */
export function returnPath(callbackUrl: string | null, fallback = "/account") {
  if (!callbackUrl) return fallback;

  // Resolve it the way a browser would, so "//evil.example", "/\\evil.example"
  // and "https:evil.example" are all seen for what they are.
  const site = "http://this-site.invalid";
  try {
    const url = new URL(callbackUrl, site);
    if (url.origin !== site) return fallback;

    // "/.//evil.example" stays on this site while it is parsed, and comes out as
    // "//evil.example", which a browser then reads as another site.
    const path = url.pathname + url.search + url.hash;
    return path.startsWith("//") ? fallback : path;
  } catch {
    return fallback;
  }
}
