import * as React from "react";
import { Navbar, Footer, CartDrawer } from "@/components/organisms";

/**
 * StorefrontLayout — Template
 *
 * Base layout for all storefront pages.
 * Includes the Navbar, main content area, Footer, and CartDrawer.
 */

export interface StorefrontLayoutProps {
  children: React.ReactNode;
}

export function StorefrontLayout({ children }: StorefrontLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col pt-0">
      <Navbar />
      <main className="flex-1 flex flex-col">{children}</main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
