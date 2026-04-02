interface JsonLdProps {
  data: Record<string, unknown>;
}

/**
 * Renders a JSON-LD structured data script tag.
 * Used for SEO — tells search engines about the content type (Product, Organization, etc.)
 */
export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data),
      }}
    />
  );
}

/** Organization structured data for the home page */
export function OrganizationJsonLd() {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "Organization",
        name: "ComFab",
        url: process.env.NEXT_PUBLIC_APP_URL || "https://comfab.example.com",
        description:
          "ComFab specializes in premium medical compression garments for burns, cosmetic surgery, liposuction, varicose veins and more.",
        contactPoint: {
          "@type": "ContactPoint",
          telephone: "+20-123-456-7890",
          contactType: "customer service",
          areaServed: ["EG", "SA", "AE"],
          availableLanguage: ["Arabic", "English"],
        },
      }}
    />
  );
}

/** Product structured data for product detail pages */
export function ProductJsonLd({
  name,
  description,
  price,
  currency = "EGP",
  image,
  url,
  availability = "InStock",
}: {
  name: string;
  description?: string;
  price: number;
  currency?: string;
  image?: string;
  url: string;
  availability?: "InStock" | "OutOfStock" | "PreOrder";
}) {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "Product",
        name,
        description,
        image,
        url,
        offers: {
          "@type": "Offer",
          price,
          priceCurrency: currency,
          availability: `https://schema.org/${availability}`,
          seller: {
            "@type": "Organization",
            name: "ComFab",
          },
        },
      }}
    />
  );
}

/** BreadcrumbList structured data */
export function BreadcrumbJsonLd({
  items,
}: {
  items: { name: string; url: string }[];
}) {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: items.map((item, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: item.name,
          item: item.url,
        })),
      }}
    />
  );
}
