import { AdminLayout as TemplateAdminLayout } from "@/components/templates";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <TemplateAdminLayout>{children}</TemplateAdminLayout>;
}
