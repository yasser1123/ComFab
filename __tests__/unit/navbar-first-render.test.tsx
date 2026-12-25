import { renderToString } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { Navbar } from "@/components/organisms/Navbar";
import { useCartStore, type CartItemData } from "@/lib/stores/cart.store";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("next-auth/react", () => ({
  useSession: () => ({ data: null }),
  signOut: vi.fn(),
}));

// React compares the browser's first render with the server's HTML, and throws
// the page away and builds it again if they differ. For that first render it asks
// a store for its server snapshot, which is also what renderToString uses.
it("is the same with and without a cart in this browser", () => {
  const onTheServer = renderToString(<Navbar />);

  // What the store does as soon as it finds a saved cart in localStorage.
  useCartStore.setState({ items: [{ sizeId: "a", quantity: 3 } as CartItemData] });
  expect(renderToString(<Navbar />)).toBe(onTheServer);
});
