"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart.store";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  User,
  MapPin,
  CreditCard,
  Check,
  Loader2,
  ShoppingBag,
  ShieldCheck,
  Truck,
  Phone,
  Home,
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

  const total = subtotal();
  const count = totalItems();
  const shippingCost = total >= 1000 ? 0 : 50;
  const grandTotal = total + shippingCost;

  const currentStepIndex = STEPS.findIndex((s) => s.id === currentStep);

  // Empty cart guard
  if (items.length === 0) {
    return (
      <main className="min-h-screen">
        <div className="container mx-auto px-4 py-20 text-center">
          <div className="w-24 h-24 rounded-full gradient-section flex items-center justify-center mx-auto mb-8">
            <ShoppingBag className="h-12 w-12 text-[#32b0b0]/40" />
          </div>
          <h1 className="text-2xl font-extrabold mb-3">السلة فارغة</h1>
          <p className="text-slate-500 mb-8">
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
    <main className="min-h-screen bg-slate-50/50">
      {/* Header */}
      <div className="gradient-hero text-white py-8">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-3 mb-4">
            <Link href="/cart" className="text-white/60 hover:text-white transition-colors">
              <ArrowLeft className="h-5 w-5 rotate-180 rtl:rotate-0" />
            </Link>
            <h1 className="text-2xl font-extrabold">إتمام الطلب</h1>
          </div>

          {/* Steps Indicator */}
          <div className="flex items-center gap-2 max-w-lg">
            {STEPS.map((step, i) => {
              const isActive = currentStep === step.id;
              const isCompleted = i < currentStepIndex;
              const StepIcon = step.icon;

              return (
                <div key={step.id} className="flex items-center gap-2 flex-1">
                  <button
                    onClick={() => i <= currentStepIndex && setCurrentStep(step.id)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? "bg-white/20 text-white"
                        : isCompleted
                        ? "text-white/80 hover:bg-white/10 cursor-pointer"
                        : "text-white/30 cursor-default"
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] ${
                        isCompleted
                          ? "bg-green-400 text-white"
                          : isActive
                          ? "bg-white text-[#1e9090]"
                          : "bg-white/20 text-white/50"
                      }`}
                    >
                      {isCompleted ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <StepIcon className="h-3.5 w-3.5" />
                      )}
                    </div>
                    <span className="hidden sm:inline">{step.label}</span>
                  </button>
                  {i < STEPS.length - 1 && (
                    <div
                      className={`h-px flex-1 ${
                        i < currentStepIndex ? "bg-green-400/50" : "bg-white/15"
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form Area */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl border border-slate-100 p-6 md:p-8 shadow-sm">
              {/* Step 1: Customer Info */}
              {currentStep === "info" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-bold mb-1">معلومات العميل</h2>
                    <p className="text-sm text-slate-400">
                      أدخل بياناتك الشخصية للتواصل
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold mb-2">
                        الاسم الكامل <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="text"
                        value={customerInfo.name}
                        onChange={(e) =>
                          setCustomerInfo({ ...customerInfo, name: e.target.value })
                        }
                        placeholder="محمد أحمد"
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold mb-2">
                        رقم الهاتف <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="tel"
                        value={customerInfo.phone}
                        onChange={(e) =>
                          setCustomerInfo({ ...customerInfo, phone: e.target.value })
                        }
                        placeholder="01xxxxxxxxx"
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all text-sm"
                        dir="ltr"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold mb-2">
                        البريد الإلكتروني{" "}
                        <span className="text-slate-300">(اختياري)</span>
                      </label>
                      <input
                        type="email"
                        value={customerInfo.email}
                        onChange={(e) =>
                          setCustomerInfo({ ...customerInfo, email: e.target.value })
                        }
                        placeholder="example@email.com"
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all text-sm"
                        dir="ltr"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Shipping Address */}
              {currentStep === "shipping" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-bold mb-1">عنوان الشحن</h2>
                    <p className="text-sm text-slate-400">
                      اختر عنوان شحن محفوظ أو أدخل عنوان جديد
                    </p>
                  </div>

                  {/* Saved Addresses */}
                  {savedAddresses.length > 0 && (
                    <div className="space-y-3">
                      {savedAddresses.map((addr) => (
                        <button
                          key={addr.id}
                          type="button"
                          onClick={() => {
                            setSelectedAddressId(addr.id);
                            setUseNewAddress(false);
                          }}
                          className={`w-full flex items-start gap-3 p-4 rounded-xl border-2 text-start transition-all ${
                            !useNewAddress && selectedAddressId === addr.id
                              ? "border-[#32b0b0] bg-[#32b0b0]/5"
                              : "border-slate-200 hover:border-slate-300"
                          }`}
                        >
                          <Home className="h-5 w-5 text-slate-400 shrink-0 mt-0.5" />
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-semibold text-sm">
                                {addr.label === "home" ? "المنزل" : addr.label === "work" ? "العمل" : "آخر"}
                              </span>
                              {addr.isDefault && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#32b0b0]/10 text-[#1e9090]">
                                  افتراضي
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500">
                              {addr.line1}{addr.line2 ? `, ${addr.line2}` : ""}
                            </p>
                            <p className="text-xs text-slate-400">
                              {addr.city}{addr.state ? `, ${addr.state}` : ""}
                            </p>
                          </div>
                          {!useNewAddress && selectedAddressId === addr.id && (
                            <div className="w-6 h-6 rounded-full gradient-primary flex items-center justify-center shrink-0">
                              <Check className="h-3.5 w-3.5 text-white" />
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
                        className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 text-start transition-all ${
                          useNewAddress
                            ? "border-[#32b0b0] bg-[#32b0b0]/5"
                            : "border-dashed border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        <MapPin className="h-5 w-5 text-slate-400" />
                        <span className="text-sm font-medium">إدخال عنوان جديد</span>
                      </button>
                    </div>
                  )}

                  {/* New Address Form */}
                  {(useNewAddress || savedAddresses.length === 0) && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-semibold mb-2">
                          العنوان (سطر 1) <span className="text-red-400">*</span>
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
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold mb-2">
                          العنوان (سطر 2){" "}
                          <span className="text-slate-300">(اختياري)</span>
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
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all text-sm"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-semibold mb-2">
                            المدينة <span className="text-red-400">*</span>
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
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold mb-2">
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
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all text-sm"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold mb-2">
                          الرمز البريدي{" "}
                          <span className="text-slate-300">(اختياري)</span>
                        </label>
                        <input
                          type="text"
                          value={shippingAddress.zip}
                          onChange={(e) =>
                            setShippingAddress({
                              ...shippingAddress,
                              zip: e.target.value,
                            })
                          }
                          placeholder="11511"
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all text-sm"
                          dir="ltr"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Step 3: Payment */}
              {currentStep === "payment" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-bold mb-1">طريقة الدفع</h2>
                    <p className="text-sm text-slate-400">
                      اختر طريقة الدفع المفضلة لديك
                    </p>
                  </div>

                  <div className="space-y-3">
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
                        className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 text-start transition-all ${
                          paymentMethod === method.id
                            ? "border-[#32b0b0] bg-[#32b0b0]/5"
                            : method.active
                            ? "border-slate-200 hover:border-slate-300"
                            : "border-slate-100 opacity-50 cursor-not-allowed"
                        }`}
                      >
                        <span className="text-2xl">{method.icon}</span>
                        <div className="flex-1">
                          <span className="font-semibold text-sm block">
                            {method.label}
                          </span>
                          <span className="text-xs text-slate-400">
                            {method.desc}
                          </span>
                        </div>
                        {paymentMethod === method.id && (
                          <div className="w-6 h-6 rounded-full gradient-primary flex items-center justify-center">
                            <Check className="h-3.5 w-3.5 text-white" />
                          </div>
                        )}
                        {!method.active && (
                          <span className="badge-coming-soon text-[10px]">قريباً</span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 4: Review */}
              {currentStep === "review" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-bold mb-1">مراجعة الطلب</h2>
                    <p className="text-sm text-slate-400">
                      تأكد من جميع البيانات قبل تأكيد الطلب
                    </p>
                  </div>

                  {/* Customer Info Summary */}
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-2 mb-3">
                      <User className="h-4 w-4 text-[#32b0b0]" />
                      <span className="font-semibold text-sm">معلومات العميل</span>
                      <button
                        onClick={() => setCurrentStep("info")}
                        className="ms-auto text-xs text-[#32b0b0] hover:underline"
                      >
                        تعديل
                      </button>
                    </div>
                    <div className="text-sm space-y-1 text-slate-600">
                      <p>{customerInfo.name}</p>
                      <p dir="ltr" className="text-start">
                        <Phone className="h-3.5 w-3.5 inline me-1" />
                        {customerInfo.phone}
                      </p>
                      {customerInfo.email && <p>{customerInfo.email}</p>}
                    </div>
                  </div>

                  {/* Shipping Summary */}
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-2 mb-3">
                      <MapPin className="h-4 w-4 text-[#32b0b0]" />
                      <span className="font-semibold text-sm">عنوان الشحن</span>
                      <button
                        onClick={() => setCurrentStep("shipping")}
                        className="ms-auto text-xs text-[#32b0b0] hover:underline"
                      >
                        تعديل
                      </button>
                    </div>
                    <div className="text-sm text-slate-600">
                      <p>{shippingAddress.line1}</p>
                      {shippingAddress.line2 && <p>{shippingAddress.line2}</p>}
                      <p>
                        {shippingAddress.city}
                        {shippingAddress.state && `, ${shippingAddress.state}`}
                        {shippingAddress.zip && ` ${shippingAddress.zip}`}
                      </p>
                    </div>
                  </div>

                  {/* Payment Summary */}
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-2 mb-3">
                      <CreditCard className="h-4 w-4 text-[#32b0b0]" />
                      <span className="font-semibold text-sm">طريقة الدفع</span>
                      <button
                        onClick={() => setCurrentStep("payment")}
                        className="ms-auto text-xs text-[#32b0b0] hover:underline"
                      >
                        تعديل
                      </button>
                    </div>
                    <p className="text-sm text-slate-600">
                      {paymentMethod === "cash_on_delivery"
                        ? "💵 الدفع عند الاستلام"
                        : paymentMethod}
                    </p>
                  </div>

                  {/* Items */}
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-2 mb-3">
                      <ShoppingBag className="h-4 w-4 text-[#32b0b0]" />
                      <span className="font-semibold text-sm">
                        المنتجات ({count})
                      </span>
                    </div>
                    <div className="space-y-3">
                      {items.map((item) => (
                        <div
                          key={item.sizeId}
                          className="flex items-center justify-between text-sm"
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-slate-700 font-medium">
                              {item.productNameAr || item.productName}
                            </span>
                            <span className="text-xs text-slate-400">
                              ({item.sizeLabel}) × {item.quantity}
                            </span>
                          </div>
                          <span className="font-semibold">
                            {(item.unitPrice * item.quantity).toLocaleString(
                              "ar-EG"
                            )}{" "}
                            ج.م
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {error && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">
                      {error}
                    </div>
                  )}
                </div>
              )}

              {/* Navigation */}
              <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-100">
                {currentStepIndex > 0 ? (
                  <Button variant="outline" onClick={goBack} className="gap-2">
                    <ArrowRight className="h-4 w-4 rotate-180 rtl:rotate-0" />
                    السابق
                  </Button>
                ) : (
                  <Button variant="ghost" asChild>
                    <Link href="/cart">العودة للسلة</Link>
                  </Button>
                )}

                {currentStep === "review" ? (
                  <Button
                    size="lg"
                    onClick={handleSubmitOrder}
                    disabled={isSubmitting}
                    className="gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        جاري تأكيد الطلب...
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="h-5 w-5" />
                        تأكيد الطلب ({grandTotal.toLocaleString("ar-EG")} ج.م)
                      </>
                    )}
                  </Button>
                ) : (
                  <Button
                    onClick={goNext}
                    disabled={!canProceed()}
                    className="gap-2"
                  >
                    التالي
                    <ArrowLeft className="h-4 w-4 rotate-180 rtl:rotate-0" />
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar Summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
              <h3 className="font-bold text-lg mb-4">ملخص الطلب</h3>

              <div className="space-y-3 mb-5">
                {items.map((item) => (
                  <div
                    key={item.sizeId}
                    className="flex items-center gap-3 text-sm"
                  >
                    <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0 overflow-hidden">
                      {item.productImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.productImage}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-sm opacity-20">🏥</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium line-clamp-1 text-xs">
                        {item.productNameAr || item.productName}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {item.sizeLabel} × {item.quantity}
                      </p>
                    </div>
                    <span className="font-semibold text-xs shrink-0">
                      {(item.unitPrice * item.quantity).toLocaleString("ar-EG")}{" "}
                      ج.م
                    </span>
                  </div>
                ))}
              </div>

              <div className="h-px bg-slate-100 mb-4" />

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">المجموع الفرعي</span>
                  <span>{total.toLocaleString("ar-EG")} ج.م</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">الشحن</span>
                  <span className={shippingCost === 0 ? "text-green-500 font-medium" : ""}>
                    {shippingCost === 0
                      ? "مجاني"
                      : `${shippingCost.toLocaleString("ar-EG")} ج.م`}
                  </span>
                </div>
                <div className="h-px bg-slate-100" />
                <div className="flex justify-between font-bold text-base">
                  <span>الإجمالي</span>
                  <span className="gradient-text">
                    {grandTotal.toLocaleString("ar-EG")} ج.م
                  </span>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2 text-xs text-slate-400">
                <Truck className="h-4 w-4 text-[#32b0b0]" />
                {shippingCost === 0
                  ? "شحن مجاني لطلبك! 🎉"
                  : "شحن مجاني للطلبات فوق ١٬٠٠٠ ج.م"}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
