import { Header } from "@/components/storefront/Header";
import { Footer } from "@/components/storefront/Footer";
import { CartDrawer } from "@/components/storefront/CartDrawer";

export default function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col relative flex-1">
      <Header />
      <div className="flex-1 flex flex-col">
          {children}
      </div>
      <Footer />
      <CartDrawer />
    </div>
  );
}
