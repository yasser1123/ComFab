"use client";

import { useCallback, useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useAnalytics } from "@/hooks/use-analytics";
import { useCartStore } from "@/lib/stores/cart.store";
import { fromMinor, minorToNumber } from "@/lib/money";
import { calculateTotals } from "@/lib/pricing";
import { Button } from "@/components/atoms/Button";
import { Heading } from "@/components/atoms/Heading";
import { Icon } from "@/components/atoms/Icon";
import Link from "next/link";
import CheckoutLoading from "./loading";
import {
  ArrowLeft,
  ArrowRight,
  User,
  MapPin,
  CreditCard,
  Check,
  Loader2,
  Home,
  Stethoscope,
} from "lucide-react";

interface SavedAddress {
  id: string;
  label: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string | null;
  zip: string | null;
  country: string;
  isDefault: boolean;
}

interface ShortLine {
  sizeId: string;
  name: string;
  available: number;
}

type Step = "info" | "shipping" | "payment" | "review";

const STEPS: { id: Step; label: string; icon: React.ElementType }[] = [
  { id: "info", label: "المعلومات", icon: User },
  { id: "shipping", label: "العنوان", icon: MapPin },
  { id: "payment", label: "الدفع", icon: CreditCard },
  { id: "review", label: "المراجعة", icon: Check },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { items, pricedLines, totalItems, clearCartLocal, syncFromServer } =
    useCartStore();
  const { trackEvent } = useAnalytics();
  const [currentStep, setCurrentStep] = useState<Step>("info");
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Stable for this checkout attempt, so a double-click or a retry after a
  // network blip cannot create two orders. Reset only after one succeeds.
  const idempotencyKey = useRef<string>(crypto.randomUUID());
  const [error, setError] = useState("");
  // What is short, by name, when an order is refused for lack of stock.
  const [shortLines, setShortLines] = useState<ShortLine[]>([]);

  // The order is built from the server's cart, not from this browser's copy.
  // After signing in on another device the two can differ, so show the one that
  // will be charged.
  const [cart, setCart] = useState<"loading" | "loaded" | "failed">("loading");
  const loadCart = useCallback(
    () =>
      syncFromServer().then((answered) => setCart(answered ? "loaded" : "failed")),
    [syncFromServer]
  );

  useEffect(() => {
    void loadCart();
  }, [loadCart]);

  // Saved addresses
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [useNewAddress, setUseNewAddress] = useState(false);

  // Form state
  const [typed, setTyped] = useState<{ name?: string; email?: string; phone?: string }>({});
  // The account's name and email only stand in for what was not typed. Kept
  // apart, so that a session that loads late cannot replace anything.
  const customerInfo = {
    name: typed.name ?? session?.user?.name ?? "",
    email: typed.email ?? session?.user?.email ?? "",
    phone: typed.phone ?? "",
  };

  const [shippingAddress, setShippingAddress] = useState({
    line1: "",
    line2: "",
    city: "",
    state: "",
    zip: "",
  });

  // Fetch saved addresses. Once per account: the session is asked for again every
  // few minutes, as a new object each time, and running this again would put the
  // default address back over the one that was picked.
  const userId = session?.user?.id;
  useEffect(() => {
    if (userId) {
      fetch("/api/account/addresses")
        .then((res) => res.json())
        .then((data) => {
          const addrs = data.addresses || [];
          setSavedAddresses(addrs);
          const defaultAddr = addrs.find((a: SavedAddress) => a.isDefault);
          if (defaultAddr) {
            setSelectedAddressId(defaultAddr.id);
          } else if (addrs.length > 0) {
            setSelectedAddressId(addrs[0].id);
          } else {
            setUseNewAddress(true);
          }
        });
    }
  }, [userId]);

  const [paymentMethod, setPaymentMethod] = useState("cash_on_delivery");

  // Doctor discount state
  const [discountPercent, setDiscountPercent] = useState(0);
  const [discountTierName, setDiscountTierName] = useState<string | null>(null);

  const count = totalItems();
  // The same rules the server charges by. See src/lib/pricing.ts.
  const totals = calculateTotals(pricedLines(), discountPercent);
  const total = minorToNumber(totals.subtotalMinor);
  const discountAmount = minorToNumber(totals.discountMinor);
  const shippingCost = minorToNumber(totals.shippingMinor);
  const grandTotal = minorToNumber(totals.totalMinor);

  const startTracked = useRef(false);
  useEffect(() => {
    if (count === 0 || startTracked.current) return;
    startTracked.current = true;
    void trackEvent("checkout_start");
  }, [count, trackEvent]);

  const selectedAddress = useNewAddress
    ? shippingAddress
    : savedAddresses.find((address) => address.id === selectedAddressId);

  // Fetch doctor discount whenever cart changes
  const loadDiscount = useCallback(
    (totalPieces: number) =>
      fetch(`/api/doctor/discount?quantity=${totalPieces}`)
        .then((res) => res.json())
        .catch(() => ({}))
        .then((data) => {
          setDiscountPercent(data.discountPercent || 0);
          setDiscountTierName(data.tierName || null);
        }),
    []
  );

  useEffect(() => {
    if (!session?.user?.id || count <= 0) return;
    void loadDiscount(count);
  }, [session?.user?.id, count, loadDiscount]);

  const currentStepIndex = STEPS.findIndex((s) => s.id === currentStep);

  // Empty cart guard. Not while submitting: a successful order empties the cart a
  // moment before the confirmation page opens. And only the server can say that
  // the cart is empty: until it has answered, this browser just knows of nothing.
  if (items.length === 0 && !isSubmitting) {
    if (cart === "loading") return <CheckoutLoading />;

    if (cart === "failed") {
      return (
        <main className="min-h-screen bg-mesh">
          <div className="container mx-auto px-4 py-20 text-center">
            <Heading level={2} className="mb-3">تعذر تحميل السلة</Heading>
            <p className="text-[var(--on-surface-variant)] mb-8">
              تأكد من اتصالك بالإنترنت ثم حاول مرة أخرى
            </p>
            <Button
              size="lg"
              onClick={() => {
                setCart("loading");
                void loadCart();
              }}
            >
              إعادة المحاولة
            </Button>
          </div>
        </main>
      );
    }

    return (
      <main className="min-h-screen bg-mesh">
        <div className="container mx-auto px-4 py-20 text-center">
          <div className="w-24 h-24 rounded-full gradient-section flex items-center justify-center mx-auto mb-8">
             <Icon name="shopping_bag" className="text-[var(--primary)] text-5xl" />
          </div>
          <Heading level={2} className="mb-3">السلة فارغة</Heading>
          <p className="text-[var(--on-surface-variant)] mb-8">
            لا يمكنك إتمام الطلب بدون منتجات في السلة
          </p>
          <Button size="lg" asChild>
            <Link href="/products">تصفح المنتجات</Link>
          </Button>
        </div>
      </main>
    );
  }

  const goNext = () => {
    const idx = STEPS.findIndex((s) => s.id === currentStep);
    if (idx < STEPS.length - 1) {
      setCurrentStep(STEPS[idx + 1].id);
    }
  };

  const goBack = () => {
    const idx = STEPS.findIndex((s) => s.id === currentStep);
    if (idx > 0) {
      setCurrentStep(STEPS[idx - 1].id);
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case "info":
        return customerInfo.name.trim() && customerInfo.phone.trim();
      case "shipping":
        if (useNewAddress) {
          return shippingAddress.line1.trim() && shippingAddress.city.trim();
        }
        return !!selectedAddressId;
      case "payment":
        return !!paymentMethod;
      case "review":
        return true;
      default:
        return false;
    }
  };

  const handleSubmitOrder = async () => {
    setIsSubmitting(true);
    setError("");
    setShortLines([]);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey.current,
        },
        body: JSON.stringify({
          customerInfo,
          shippingAddress: useNewAddress ? shippingAddress : undefined,
          shippingAddressId: !useNewAddress ? selectedAddressId : undefined,
          paymentMethod,
          // The amount on this page. The server refuses the order if it would
          // charge anything else.
          expectedTotal: fromMinor(totals.totalMinor),
        }),
      });

      // No JSON means that the answer was cut short, or that something in front
      // of the shop answered in its place. Either way it is not known whether
      // the order was placed, the same as when no answer came.
      const data = await res.json();

      if (!res.ok) {
        // Prices, stock or the cart moved under this page. Load what the server
        // has, so the shopper sees it before trying again.
        if (res.status === 409) {
          setShortLines(data.lines ?? []);
          await loadCart();
          await loadDiscount(useCartStore.getState().totalItems());
        }
        setError(data.error || "تعذر تأكيد الطلب. حاول مرة أخرى");
        setIsSubmitting(false);
        return;
      }

      void trackEvent("purchase", { orderNumber: data.order.orderNumber });

      // orderService.create() has already emptied the server cart, so only the
      // local copy needs dropping.
      clearCartLocal();
      idempotencyKey.current = crypto.randomUUID();

      // Navigate to confirmation page
      router.push(`/order-confirmation?order=${data.order.orderNumber}`);
    } catch {
      // True because the key stays the same until an order succeeds: if this one
      // did arrive, the next try gets that same order back.
      setError(
        "انقطع الاتصال قبل وصول الرد. حاول مرة أخرى، ولا تقلق: لن يُسجّل طلبك مرتين"
      );
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen" dir="rtl">
      {/* Header */}
      <div className="pt-32 pb-6 px-6 md:px-12 max-w-7xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <Link href="/cart" className="w-10 h-10 rounded-full flex items-center justify-center bg-[var(--surface-container-high)] text-[var(--on-surface-variant)] hover:bg-[var(--primary)] hover:text-white transition-colors">
              <ArrowLeft className="h-5 w-5 rotate-180 rtl:rotate-0" />
            </Link>
            <h1 className="font-headline font-extrabold text-4xl md:text-5xl tracking-tighter text-[var(--on-surface)]">
              إتمام <span className="text-[var(--primary)] italic">الطلب</span>
            </h1>
          </div>

          {/* Steps Indicator */}
          <div className="flex items-center gap-2 w-full">
            {STEPS.map((step, i) => {
              const isActive = currentStep === step.id;
              const isCompleted = i < currentStepIndex;
              const StepIcon = step.icon;

              return (
                <div key={step.id} className="flex items-center gap-2 flex-1">
                  <button
                    onClick={() => i <= currentStepIndex && setCurrentStep(step.id)}
                    className={`flex items-center gap-3 px-4 py-2.5 rounded-full text-sm font-bold transition-all ${
                      isActive
                        ? "bg-[var(--primary)] text-white shadow-md"
                        : isCompleted
                        ? "bg-white text-[var(--on-surface)] border border-[var(--outline-variant)]/20 hover:bg-[var(--surface-container-low)] cursor-pointer"
                        : "bg-white/50 text-[var(--outline)] border border-[var(--outline-variant)]/10 cursor-default"
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                        isCompleted
                          ? "bg-[var(--secondary)] text-white"
                          : isActive
                          ? "bg-white/20 text-white"
                          : "bg-[var(--surface-container-highest)] text-[var(--outline)]"
                      }`}
                    >
                      {isCompleted ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <StepIcon className="h-3.5 w-3.5" />
                      )}
                    </div>
                    <span className="hidden md:inline">{step.label}</span>
                  </button>
                  {i < STEPS.length - 1 && (
                    <div
                      className={`h-1 flex-1 rounded-full ${
                        i < currentStepIndex ? "bg-[var(--secondary)]" : "bg-[var(--outline-variant)]/20"
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

      <div className="px-6 md:px-12 pb-24 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Form Area */}
          <div className="lg:col-span-8">
            <div className="glass-card rounded-[2rem] p-6 md:p-10 shadow-sm">
              {/* Step 1: Customer Info */}
              {currentStep === "info" && (
                <div className="space-y-8 animate-in fade-in zoom-in-95 duration-300">
                  <div>
                    <Heading level={4} className="mb-2">معلومات العميل</Heading>
                    <p className="text-sm text-[var(--on-surface-variant)]">
                      أدخل بياناتك الشخصية للتواصل
                    </p>
                  </div>

                  <div className="space-y-5">
                    <div>
                      <label htmlFor="checkout-name" className="block text-sm font-bold mb-2">
                        الاسم الكامل <span className="text-[var(--error)]">*</span>
                      </label>
                      <input
                        id="checkout-name"
                        type="text"
                        value={customerInfo.name}
                        onChange={(e) =>
                          setTyped({ ...typed, name: e.target.value })
                        }
                        placeholder="محمد أحمد"
                        className="w-full px-5 py-3.5 rounded-xl border border-[var(--outline-variant)]/20 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 outline-none transition-all text-sm bg-white"
                      />
                    </div>

                    <div>
                      <label htmlFor="checkout-phone" className="block text-sm font-bold mb-2">
                        رقم الهاتف <span className="text-[var(--error)]">*</span>
                      </label>
                      <input
                        id="checkout-phone"
                        type="tel"
                        value={customerInfo.phone}
                        onChange={(e) =>
                          setTyped({ ...typed, phone: e.target.value })
                        }
                        placeholder="01xxxxxxxxx"
                        className="w-full px-5 py-3.5 rounded-xl border border-[var(--outline-variant)]/20 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 outline-none transition-all text-sm bg-white"
                        dir="ltr"
                      />
                    </div>

                    <div>
                      <label htmlFor="checkout-email" className="block text-sm font-bold mb-2">
                        البريد الإلكتروني{" "}
                        <span className="text-[var(--outline)] font-normal">(اختياري)</span>
                      </label>
                      <input
                        id="checkout-email"
                        type="email"
                        value={customerInfo.email}
                        onChange={(e) =>
                          setTyped({ ...typed, email: e.target.value })
                        }
                        placeholder="example@email.com"
                        className="w-full px-5 py-3.5 rounded-xl border border-[var(--outline-variant)]/20 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 outline-none transition-all text-sm bg-white"
                        dir="ltr"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Shipping Address */}
              {currentStep === "shipping" && (
                <div className="space-y-8 animate-in fade-in zoom-in-95 duration-300">
                  <div>
                    <Heading level={4} className="mb-2">عنوان الشحن</Heading>
                    <p className="text-sm text-[var(--on-surface-variant)]">
                      اختر عنوان شحن محفوظ أو أدخل عنوان جديد
                    </p>
                  </div>

                  {/* Saved Addresses */}
                  {savedAddresses.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {savedAddresses.map((addr) => (
                        <button
                          key={addr.id}
                          type="button"
                          onClick={() => {
                            setSelectedAddressId(addr.id);
                            setUseNewAddress(false);
                          }}
                          className={`flex items-start gap-3 p-5 rounded-2xl border-2 text-start transition-all ${
                            !useNewAddress && selectedAddressId === addr.id
                              ? "border-[var(--primary)] bg-[var(--primary)]/5 shadow-sm"
                              : "border-[var(--outline-variant)]/20 bg-white hover:border-[var(--outline)]"
                          }`}
                        >
                          <Home className={`h-5 w-5 shrink-0 mt-0.5 ${!useNewAddress && selectedAddressId === addr.id ? 'text-[var(--primary)]' : 'text-[var(--outline)]'}`} />
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="font-bold text-sm text-[var(--on-surface)]">
                                {addr.label === "home" ? "المنزل" : addr.label === "work" ? "العمل" : "آخر"}
                              </span>
                              {addr.isDefault && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--secondary)]/10 text-[var(--secondary)]">
                                  افتراضي
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[var(--on-surface-variant)] leading-relaxed">
                              {addr.line1}{addr.line2 ? `, ${addr.line2}` : ""}
                            </p>
                            <p className="text-xs text-[var(--outline)] mt-1">
                              {addr.city}{addr.state ? `, ${addr.state}` : ""}
                            </p>
                          </div>
                          {!useNewAddress && selectedAddressId === addr.id && (
                            <div className="w-5 h-5 rounded-full gradient-primary flex items-center justify-center shrink-0">
                              <Check className="h-3 w-3 text-white" />
                            </div>
                          )}
                        </button>
                      ))}

                      {/* Use new address toggle */}
                      <button
                        type="button"
                        onClick={() => {
                          setUseNewAddress(true);
                          setSelectedAddressId(null);
                        }}
                        className={`flex items-center justify-center gap-3 p-5 rounded-2xl border-2 border-dashed text-center transition-all ${
                          useNewAddress
                            ? "border-[var(--primary)] bg-[var(--primary)]/5 text-[var(--primary)]"
                            : "border-[var(--outline-variant)]/40 hover:border-[var(--primary)] hover:bg-white text-[var(--outline)] hover:text-[var(--primary)]"
                        }`}
                      >
                        <MapPin className="h-5 w-5" />
                        <span className="text-sm font-bold">إدخال عنوان جديد</span>
                      </button>
                    </div>
                  )}

                  {/* New Address Form */}
                  {(useNewAddress || savedAddresses.length === 0) && (
                    <div className="space-y-5 bg-[var(--surface-container-lowest)] p-6 rounded-2xl border border-[var(--outline-variant)]/10">
                      <div>
                        <label htmlFor="checkout-line1" className="block text-sm font-bold mb-2">
                          العنوان (سطر 1) <span className="text-[var(--error)]">*</span>
                        </label>
                        <input
                          id="checkout-line1"
                          type="text"
                          value={shippingAddress.line1}
                          onChange={(e) =>
                            setShippingAddress({
                              ...shippingAddress,
                              line1: e.target.value,
                            })
                          }
                          placeholder="الشارع، رقم المبنى"
                          className="w-full px-5 py-3.5 rounded-xl border border-[var(--outline-variant)]/20 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 outline-none transition-all text-sm bg-white"
                        />
                      </div>

                      <div>
                        <label htmlFor="checkout-line2" className="block text-sm font-bold mb-2">
                          العنوان (سطر 2){" "}
                          <span className="text-[var(--outline)] font-normal">(اختياري)</span>
                        </label>
                        <input
                          id="checkout-line2"
                          type="text"
                          value={shippingAddress.line2}
                          onChange={(e) =>
                            setShippingAddress({
                              ...shippingAddress,
                              line2: e.target.value,
                            })
                          }
                          placeholder="الشقة، الدور"
                          className="w-full px-5 py-3.5 rounded-xl border border-[var(--outline-variant)]/20 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 outline-none transition-all text-sm bg-white"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="checkout-city" className="block text-sm font-bold mb-2">
                            المدينة <span className="text-[var(--error)]">*</span>
                          </label>
                          <input
                            id="checkout-city"
                            type="text"
                            value={shippingAddress.city}
                            onChange={(e) =>
                              setShippingAddress({
                                ...shippingAddress,
                                city: e.target.value,
                              })
                            }
                            placeholder="القاهرة"
                            className="w-full px-5 py-3.5 rounded-xl border border-[var(--outline-variant)]/20 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 outline-none transition-all text-sm bg-white"
                          />
                        </div>
                        <div>
                          <label htmlFor="checkout-state" className="block text-sm font-bold mb-2">
                            المحافظة
                          </label>
                          <input
                            id="checkout-state"
                            type="text"
                            value={shippingAddress.state}
                            onChange={(e) =>
                              setShippingAddress({
                                ...shippingAddress,
                                state: e.target.value,
                              })
                            }
                            placeholder="القاهرة"
                            className="w-full px-5 py-3.5 rounded-xl border border-[var(--outline-variant)]/20 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 outline-none transition-all text-sm bg-white"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Step 3: Payment */}
              {currentStep === "payment" && (
                <div className="space-y-8 animate-in fade-in zoom-in-95 duration-300">
                  <div>
                    <Heading level={4} className="mb-2">طريقة الدفع</Heading>
                    <p className="text-sm text-[var(--on-surface-variant)]">
                      اختر طريقة الدفع المفضلة لديك
                    </p>
                  </div>

                  <div className="space-y-4">
                    {[
                      {
                        id: "cash_on_delivery",
                        label: "الدفع عند الاستلام",
                        desc: "ادفع نقداً عند استلام الطلب",
                        icon: "💵",
                        active: true,
                      },
                      {
                        id: "credit_card",
                        label: "بطاقة ائتمان",
                        desc: "Visa, Mastercard — قريباً",
                        icon: "💳",
                        active: false,
                      },
                      {
                        id: "mobile_wallet",
                        label: "المحفظة الإلكترونية",
                        desc: "فودافون كاش، أورانج كاش — قريباً",
                        icon: "📱",
                        active: false,
                      },
                    ].map((method) => (
                      <button
                        key={method.id}
                        disabled={!method.active}
                        onClick={() => setPaymentMethod(method.id)}
                        className={`w-full flex items-center gap-4 p-5 rounded-2xl border-2 text-start transition-all ${
                          paymentMethod === method.id
                            ? "border-[var(--primary)] bg-[var(--primary)]/5 shadow-sm"
                            : method.active
                            ? "border-[var(--outline-variant)]/20 bg-white hover:border-[var(--outline)]"
                            : "border-[var(--outline-variant)]/10 bg-[var(--surface-container-low)] opacity-60 cursor-not-allowed"
                        }`}
                      >
                        <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center text-2xl shadow-sm border border-[var(--outline-variant)]/10 shrink-0">
                           {method.icon}
                        </div>
                        <div className="flex-1">
                          <span className="font-bold text-sm block text-[var(--on-surface)] mb-0.5">
                            {method.label}
                          </span>
                          <span className="text-xs text-[var(--outline)]">
                            {method.desc}
                          </span>
                        </div>
                        {paymentMethod === method.id && (
                          <div className="w-6 h-6 rounded-full gradient-primary flex items-center justify-center shrink-0">
                            <Check className="h-3.5 w-3.5 text-white" />
                          </div>
                        )}
                        {!method.active && (
                          <span className="text-[10px] font-bold px-2 py-1 rounded-md bg-[var(--surface-container-highest)] text-[var(--outline)] uppercase tracking-wider">
                            قريباً
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 4: Review */}
              {currentStep === "review" && (
                <div className="space-y-8 animate-in fade-in zoom-in-95 duration-300">
                  <div>
                    <Heading level={4} className="mb-2">مراجعة الطلب</Heading>
                    <p className="text-sm text-[var(--on-surface-variant)]">
                      تأكد من جميع البيانات قبل تأكيد الطلب
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Customer Info Summary */}
                    <div className="p-5 rounded-2xl bg-white border border-[var(--outline-variant)]/10 shadow-sm">
                      <div className="flex items-center justify-between mb-4 pb-4 border-b border-[var(--outline-variant)]/5">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-[var(--primary)]/10 flex items-center justify-center">
                            <User className="h-4 w-4 text-[var(--primary)]" />
                          </div>
                          <span className="font-bold text-sm">معلومات العميل</span>
                        </div>
                        <button
                          onClick={() => setCurrentStep("info")}
                          className="text-xs font-bold text-[var(--primary)] hover:underline"
                        >
                          تعديل
                        </button>
                      </div>
                      <div className="text-sm space-y-2 text-[var(--on-surface-variant)]">
                        <p className="font-medium text-[var(--on-surface)]">{customerInfo.name}</p>
                        <p dir="ltr" className="text-start">{customerInfo.phone}</p>
                        {customerInfo.email && <p>{customerInfo.email}</p>}
                      </div>
                    </div>

                    {/* Shipping Summary */}
                    <div className="p-5 rounded-2xl bg-white border border-[var(--outline-variant)]/10 shadow-sm">
                      <div className="flex items-center justify-between mb-4 pb-4 border-b border-[var(--outline-variant)]/5">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-[var(--secondary)]/10 flex items-center justify-center">
                            <MapPin className="h-4 w-4 text-[var(--secondary)]" />
                          </div>
                          <span className="font-bold text-sm">عنوان الشحن</span>
                        </div>
                        <button
                          onClick={() => setCurrentStep("shipping")}
                          className="text-xs font-bold text-[var(--primary)] hover:underline"
                        >
                          تعديل
                        </button>
                      </div>
                      <div className="text-sm text-[var(--on-surface-variant)] space-y-1">
                        <p>{selectedAddress?.line1}</p>
                        {selectedAddress?.line2 && <p>{selectedAddress.line2}</p>}
                        <p>
                          {selectedAddress?.city}
                          {selectedAddress?.state && `, ${selectedAddress.state}`}
                          {selectedAddress?.zip && ` ${selectedAddress.zip}`}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Payment Summary */}
                  <div className="p-5 rounded-2xl bg-white border border-[var(--outline-variant)]/10 shadow-sm">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-xl">
                          {paymentMethod === "cash_on_delivery" ? "💵" : "💳"}
                        </div>
                        <div>
                          <span className="font-bold text-sm block">طريقة الدفع</span>
                          <p className="text-xs text-[var(--on-surface-variant)]">
                            {paymentMethod === "cash_on_delivery" ? "الدفع عند الاستلام" : paymentMethod}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => setCurrentStep("payment")}
                        className="text-xs font-bold text-[var(--primary)] hover:underline"
                      >
                        تعديل
                      </button>
                    </div>
                  </div>

                  {/* Items Summary Inline List */}
                  <div className="p-5 rounded-2xl bg-white border border-[var(--outline-variant)]/10 shadow-sm">
                    <Heading level={5} className="mb-4">قائمة المنتجات ({count})</Heading>
                    <div className="space-y-4">
                      {items.map((item) => (
                        <div key={item.sizeId} className="flex justify-between items-center text-sm border-b border-[var(--outline-variant)]/5 pb-3 last:border-0 last:pb-0">
                          <span className="font-medium text-[var(--on-surface)] line-clamp-1">{item.productNameAr || item.productName} <span className="text-[var(--outline)] font-normal text-xs mx-1">× {item.quantity} ({item.sizeLabel})</span></span>
                          <span className="font-bold whitespace-nowrap">{(item.unitPrice * item.quantity).toLocaleString("ar-EG")} ج.م</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="p-4 rounded-xl bg-[var(--error-container)]/30 border border-[var(--error)]/20 text-[var(--error)] text-sm font-semibold"
                    >
                      {error}
                      {shortLines.length > 0 && (
                        <ul className="mt-2 space-y-1 font-medium">
                          {shortLines.map((line) => (
                            <li key={line.sizeId}>
                              {line.name}:{" "}
                              {line.available > 0
                                ? `المتاح ${line.available.toLocaleString("ar-EG")} فقط`
                                : "نفدت الكمية"}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Navigation Actions */}
              <div className="flex items-center justify-between mt-10 pt-6 border-t border-[var(--outline-variant)]/10">
                {currentStepIndex > 0 ? (
                  <Button variant="outline" onClick={goBack} className="gap-2">
                    <ArrowRight className="h-4 w-4 rotate-180 rtl:rotate-0" />
                    عودة للخلف
                  </Button>
                ) : (
                  <Button variant="ghost" asChild className="text-[var(--outline)]">
                    <Link href="/cart">العودة للسلة</Link>
                  </Button>
                )}

                {currentStep === "review" ? (
                  <Button
                    size="lg"
                    variant="science"
                    onClick={handleSubmitOrder}
                    disabled={isSubmitting}
                    className="gap-2 px-8"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        جاري التأكيد...
                      </>
                    ) : (
                      <>
                         تأكيد الطلب 
                      </>
                    )}
                  </Button>
                ) : (
                  <Button
                    size="lg"
                    onClick={goNext}
                    disabled={!canProceed()}
                    className="gap-2 px-8"
                  >
                    استمرار
                    <ArrowLeft className="h-4 w-4 rotate-180 rtl:rotate-0" />
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar Summary */}
          <div className="lg:col-span-4">
            <div className="sticky top-8 glass-card rounded-[2rem] p-8">
              <Heading level={4} className="mb-6">ملخص الطلب</Heading>

              <div className="space-y-4 mb-6">
                {items.map((item) => (
                  <div key={item.sizeId} className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-white border border-[var(--outline-variant)]/10 flex items-center justify-center shrink-0 overflow-hidden">
                      {item.productImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.productImage}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-xl opacity-20">🏥</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-xs line-clamp-2 leading-tight mb-1 text-[var(--on-surface)]">
                        {item.productNameAr || item.productName}
                      </p>
                      <p className="text-[10px] text-[var(--outline)] uppercase tracking-wider font-semibold">
                        الكمية: {item.quantity} | {item.sizeLabel}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-4 pt-6 border-t border-[var(--outline-variant)]/10 px-2 text-sm font-medium text-[var(--on-surface-variant)] mb-6">
                <div className="flex justify-between">
                  <span>المجموع الفرعي</span>
                  <span>{total.toLocaleString("ar-EG")} ج.م</span>
                </div>

                {/* Doctor Discount Line */}
                {discountPercent > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span className="flex items-center gap-1.5">
                      <Stethoscope className="h-3.5 w-3.5" />
                      خصم طبيب ({discountTierName} — {discountPercent}%)
                    </span>
                    <span className="font-bold">-{discountAmount.toLocaleString("ar-EG")} ج.م</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>الشحن</span>
                  <span>{shippingCost.toLocaleString("ar-EG")} ج.م</span>
                </div>
              </div>

              <div className="border-t border-[var(--outline-variant)]/20 pt-6 px-2 flex justify-between items-end mb-8">
                <span className="font-headline font-bold text-xl text-[var(--on-surface)]">الإجمالي</span>
                <span className="font-headline font-black text-2xl text-[var(--primary)]">
                  {grandTotal.toLocaleString("ar-EG")} ج.م
                </span>
              </div>


            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
