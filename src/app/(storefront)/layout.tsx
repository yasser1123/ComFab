import { StorefrontLayout as TemplateStorefrontLayout } from "@/components/templates";

export default function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <TemplateStorefrontLayout>{children}</TemplateStorefrontLayout>;
}
