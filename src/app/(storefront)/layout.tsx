import { StorefrontLayout as TemplateStorefrontLayout } from "@/components/templates";
import { AnalyticsProvider } from "@/components/providers/AnalyticsProvider";

export default function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <TemplateStorefrontLayout>
      <AnalyticsProvider>{children}</AnalyticsProvider>
    </TemplateStorefrontLayout>
  );
}
