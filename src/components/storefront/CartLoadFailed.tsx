import { Button } from "@/components/atoms/Button";
import { Heading } from "@/components/atoms/Heading";

/** In place of the cart when the server did not answer. */
export function CartLoadFailed({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="container mx-auto px-4 py-20 text-center">
      <Heading level={2} className="mb-3">تعذر تحميل السلة</Heading>
      <p className="text-[var(--on-surface-variant)] mb-8">
        تأكد من اتصالك بالإنترنت ثم حاول مرة أخرى
      </p>
      <Button size="lg" onClick={onRetry}>
        إعادة المحاولة
      </Button>
    </div>
  );
}
