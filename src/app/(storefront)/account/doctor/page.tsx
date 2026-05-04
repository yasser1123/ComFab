"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Stethoscope, Loader2, CheckCircle, Clock, XCircle, AlertCircle, Shield, TrendingUp } from "lucide-react";

interface DoctorData {
  profile: {
    verificationStatus: string;
    verificationNotes: string | null;
    monthlyQuota: number;
    specialization: string;
    medicalLicenseNumber: string;
  };
  discountTier: {
    name: string;
    tiers: { minQuantity: number; maxQuantity: number | null; discountPercent: number }[];
  } | null;
  monthlyUsage: { piecesOrdered: number; discountTotal: string };
}

const statusConfig: Record<string, { label: string; desc: string; icon: React.ElementType; bg: string; text: string; border: string }> = {
  pending: { label: "Pending Review", desc: "Your application has been submitted and is awaiting review by our team.", icon: Clock, bg: "bg-amber-50", text: "text-amber-800", border: "border-amber-200" },
  under_review: { label: "Under Review", desc: "Your documents are currently being reviewed. We'll notify you once a decision is made.", icon: AlertCircle, bg: "bg-blue-50", text: "text-blue-800", border: "border-blue-200" },
  approved: { label: "Verified Doctor", desc: "Your account is verified. Enjoy exclusive wholesale pricing on all orders!", icon: CheckCircle, bg: "bg-emerald-50", text: "text-emerald-800", border: "border-emerald-200" },
  rejected: { label: "Application Rejected", desc: "Unfortunately, your application was not approved. Please contact support for more details.", icon: XCircle, bg: "bg-red-50", text: "text-red-800", border: "border-red-200" },
};

export default function DoctorDashboardPage() {
  const { data: session, status: authStatus } = useSession();
  const router = useRouter();
  const [data, setData] = useState<DoctorData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (authStatus === "loading") return;
    if (!session?.user || session.user.role !== "doctor") { router.push("/account"); return; }
    fetch("/api/doctor/profile").then((r) => r.json()).then(setData).catch(console.error).finally(() => setIsLoading(false));
  }, [session, authStatus, router]);

  if (authStatus === "loading" || isLoading) return <div className="flex items-center justify-center py-32"><Loader2 className="h-8 w-8 animate-spin text-[#32b0b0]" /></div>;
  if (!data?.profile) return <div className="flex items-center justify-center py-32"><p className="text-sm text-slate-400">No doctor profile found.</p></div>;

  const s = statusConfig[data.profile.verificationStatus] || statusConfig.pending;
  const StatusIcon = s.icon;
  const tier = data.discountTier;
  const usage = data.monthlyUsage;
  const quotaPct = data.profile.monthlyQuota > 0 ? Math.min((usage.piecesOrdered / data.profile.monthlyQuota) * 100, 100) : 0;

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl space-y-8">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#32b0b0] to-[#6c3fc2] flex items-center justify-center"><Stethoscope className="h-6 w-6 text-white" /></div>
        <div><h1 className="text-xl font-bold text-slate-800">Doctor Dashboard</h1><p className="text-sm text-slate-400">{data.profile.specialization} — License #{data.profile.medicalLicenseNumber}</p></div>
      </div>

      {/* Status Banner */}
      <div className={`p-5 rounded-2xl border ${s.border} ${s.bg}`}>
        <div className="flex items-start gap-3">
          <StatusIcon className={`h-6 w-6 ${s.text} shrink-0 mt-0.5`} />
          <div>
            <h3 className={`font-bold ${s.text}`}>{s.label}</h3>
            <p className="text-sm mt-1 opacity-80">{s.desc}</p>
            {data.profile.verificationNotes && data.profile.verificationStatus === "rejected" && (
              <p className="text-sm mt-2 italic opacity-70">Note: {data.profile.verificationNotes}</p>
            )}
          </div>
        </div>
      </div>

      {data.profile.verificationStatus === "approved" && (
        <>
          {/* Discount Tier */}
          {tier && (
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4"><Shield className="h-5 w-5 text-[#6c3fc2]" /><h3 className="font-bold text-slate-800">Your Discount Tier: <span className="text-[#6c3fc2]">{tier.name}</span></h3></div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {tier.tiers.map((t, i) => (
                  <div key={i} className="bg-[#6c3fc2]/5 rounded-xl p-3 text-center">
                    <p className="text-xs text-slate-500">{t.minQuantity}–{t.maxQuantity ?? "∞"} pcs</p>
                    <p className="text-lg font-bold text-[#6c3fc2] mt-1">{t.discountPercent}%</p>
                    <p className="text-[10px] text-slate-400">discount</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Monthly Usage */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4"><TrendingUp className="h-5 w-5 text-[#32b0b0]" /><h3 className="font-bold text-slate-800">Monthly Usage</h3></div>
            <div className="grid grid-cols-2 gap-6">
              <div><p className="text-xs text-slate-400 mb-1">Pieces Ordered This Month</p><p className="text-2xl font-bold text-slate-800">{usage.piecesOrdered}</p>{data.profile.monthlyQuota > 0 && <p className="text-xs text-slate-400">of {data.profile.monthlyQuota} quota</p>}</div>
              <div><p className="text-xs text-slate-400 mb-1">Total Savings This Month</p><p className="text-2xl font-bold text-emerald-600">{parseFloat(usage.discountTotal).toLocaleString()} EGP</p></div>
            </div>
            {data.profile.monthlyQuota > 0 && (
              <div className="mt-4">
                <div className="h-3 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-gradient-to-r from-[#32b0b0] to-[#6c3fc2] rounded-full transition-all" style={{ width: `${quotaPct}%` }} /></div>
                <p className="text-xs text-slate-400 mt-1">{quotaPct.toFixed(0)}% of monthly quota used</p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
