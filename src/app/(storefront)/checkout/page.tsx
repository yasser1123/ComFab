"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart.store";
import { Button } from "@/components/atoms/Button";
import { Heading } from "@/components/atoms/Heading";
import { Icon } from "@/components/atoms/Icon";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  User,
  MapPin,
  CreditCard,
  Check,
  Loader2,
  Truck,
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
  const { items, subtotal, totalItems, clearCart } = useCartStore();
  const [currentStep, setCurrentStep] = useState<Step>("info");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Saved addresses
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [useNewAddress, setUseNewAddress] = useState(false);

  // Form state
  const [customerInfo, setCustomerInfo] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [shippingAddress, setShippingAddress] = useState({
    line1: "",
    line2: "",
    city: "",
    state: "",
    zip: "",
  });

  // Pre-fill from session & fetch saved addresses
  useEffect(() => {
    if (session?.user) {
      setCustomerInfo((prev) => ({
        ...prev,
        name: session.user.name || prev.name,
        email: session.user.email || prev.email,
      }));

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
  }, [session]);

  const [paymentMethod, setPaymentMethod] = useState("cash_on_delivery");

  // Doctor discount state
  const [discountPercent, setDiscountPercent] = useState(0);
  const [discountTierName, setDiscountTierName] = useState<string | null>(null);

  const total = subtotal();
  const count = totalItems();
  const discountAmount = discountPercent > 0 ? total * (discountPercent / 100) : 0;
  const totalAfterDiscount = total - discountAmount;
  const shippingCost = totalAfterDiscount >= 1000 ? 0 : 50;
  const grandTotal = totalAfterDiscount + shippingCost;

  // Fetch doctor discount whenever cart changes
  useEffect(() => {
    if (!session?.user?.id) return;
    const totalPieces = items.reduce((sum, item) => sum + item.quantity, 0);
    if (totalPieces <= 0) return;

    fetch(`/api/doctor/discount?quantity=${totalPieces}`)
      .then((r) => r.json())
      .then((data) => {
        setDiscountPercent(data.discountPercent || 0);
        setDiscountTierName(data.tierName || null);
      })
      .catch(() => {
        setDiscountPercent(0);
        setDiscountTierName(null);
      });
  }, [session?.user?.id, items]);

  const currentStepIndex = STEPS.findIndex((s) => s.id === currentStep);

  // Empty cart guard
  if (items.length === 0) {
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

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: session?.user?.id,
          customerInfo,
          shippingAddress: useNewAddress ? shippingAddress : undefined,
          shippingAddressId: !useNewAddress ? selectedAddressId : undefined,
          paymentMethod,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to create order");
      }

      // Clear local cart
      clearCart();

      // Navigate to confirmation page
      router.push(`/order-confirmation?order=${data.order.orderNumber}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء إنشاء الطلب");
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
                      <label className="block text-sm font-bold mb-2">
                        الاسم الكامل <span className="text-[var(--error)]">*</span>
                      </label>
                      <input
                        type="text"
                        value={customerInfo.name}
                        onChange={(e) =>
                          setCustomerInfo({ ...customerInfo, name: e.target.value })
                        }
                        placeholder="محمد أحمد"
                        className="w-full px-5 py-3.5 rounded-xl border border-[var(--outline-variant)]/20 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 outline-none transition-all text-sm bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold mb-2">
                        رقم الهاتف <span className="text-[var(--error)]">*</span>
                      </label>
                      <input
                        type="tel"
                        value={customerInfo.phone}
                        onChange={(e) =>
                          setCustomerInfo({ ...customerInfo, phone: e.target.value })
                        }
                        placeholder="01xxxxxxxxx"
                        className="w-full px-5 py-3.5 rounded-xl border border-[var(--outline-variant)]/20 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 outline-none transition-all text-sm bg-white"
                        dir="ltr"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold mb-2">
                        البريد الإلكتروني{" "}
                        <span className="text-[var(--outline)] font-normal">(اختياري)</span>
                      </label>
                      <input
                        type="email"
                        value={customerInfo.email}
                        onChange={(e) =>
                          setCustomerInfo({ ...customerInfo, email: e.target.value })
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
                        <label className="block text-sm font-bold mb-2">
                          العنوان (سطر 1) <span className="text-[var(--error)]">*</span>
                        </label>
                        <input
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
                        <label className="block text-sm font-bold mb-2">
                          العنوان (سطر 2){" "}
                          <span className="text-[var(--outline)] font-normal">(اختياري)</span>
                        </label>
                        <input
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
                          <label className="block text-sm font-bold mb-2">
                            المدينة <span className="text-[var(--error)]">*</span>
                          </label>
                          <input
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
                          <label className="block text-sm font-bold mb-2">
                            المحافظة
                          </label>
                          <input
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
                        <p>{shippingAddress.line1}</p>
                        {shippingAddress.line2 && <p>{shippingAddress.line2}</p>}
                        <p>
                          {shippingAddress.city}
                          {shippingAddress.state && `, ${shippingAddress.state}`}
                          {shippingAddress.zip && ` ${shippingAddress.zip}`}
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
                    <div className="p-4 rounded-xl bg-[var(--error-container)]/30 border border-[var(--error)]/20 text-[var(--error)] text-sm font-semibold">
                      {error}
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
                  <span className={shippingCost === 0 ? "text-[var(--secondary)] font-bold text-xs uppercase tracking-wider" : ""}>
                    {shippingCost === 0 ? "مجاني" : `${shippingCost.toLocaleString("ar-EG")} ج.م`}
                  </span>
                </div>
              </div>

              <div className="border-t border-[var(--outline-variant)]/20 pt-6 px-2 flex justify-between items-end mb-8">
                <span className="font-headline font-bold text-xl text-[var(--on-surface)]">الإجمالي</span>
                <span className="font-headline font-black text-2xl text-[var(--primary)]">
                  {grandTotal.toLocaleString("ar-EG")} ج.م
                </span>
              </div>

              <div className="flex items-center justify-center gap-2 p-4 rounded-xl bg-[var(--secondary)]/10 text-[var(--secondary)] text-sm font-bold">
                 <Truck className="h-5 w-5" />
                 {shippingCost === 0
                  ? "سيتم شحن طلبك مجاناً! 🎉"
                  : "شحن مجاني للطلبات فوق ١٬٠٠٠ ج.م"}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
