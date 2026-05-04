"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Stethoscope, Loader2, CheckCircle, XCircle, AlertCircle, ArrowLeft,
  FileText, Building, Award, Calendar, ExternalLink,
} from "lucide-react";

interface DoctorDetail {
  profile: {
    id: string; medicalLicenseNumber: string; specialization: string;
    hospitalOrClinic: string | null; yearsOfExperience: number | null;
    medicalIdUrl: string; licenseDocumentUrl: string | null;
    additionalDocumentUrl: string | null; verificationStatus: string;
    verificationNotes: string | null; monthlyQuota: number;
    discountTierId: string | null; createdAt: string;
  };
  user: { firstName: string; lastName: string; email: string; phone: string | null; image: string | null };
  discountTier: { id: string; name: string; tiers: { minQuantity: number; maxQuantity: number | null; discountPercent: number }[] } | null;
  reviewer: { name: string; email: string } | null;
}

export default function DoctorDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [data, setData] = useState<DoctorDetail | null>(null);
  const [tiers, setTiers] = useState<{ id: string; name: string }[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reviewStatus, setReviewStatus] = useState("");
  const [notes, setNotes] = useState("");
  const [selectedTier, setSelectedTier] = useState<string | null>(null);
  const [quota, setQuota] = useState(100);

  useEffect(() => {
    Promise.all([
      fetch(`/api/admin/doctors/${id}`).then((r) => r.json()),
      fetch("/api/admin/discount-tiers").then((r) => r.json()),
    ]).then(([detail, tiersData]) => {
      setData(detail);
      setTiers(tiersData.tiers || []);
      if (detail.profile) {
        setReviewStatus(detail.profile.verificationStatus);
        setNotes(detail.profile.verificationNotes || "");
        setSelectedTier(detail.profile.discountTierId);
        setQuota(detail.profile.monthlyQuota || 100);
      }
    }).catch(console.error).finally(() => setIsLoading(false));
  }, [id]);

  const handleReview = async () => {
    if (!reviewStatus) return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/doctors/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          verificationStatus: reviewStatus,
          verificationNotes: notes,
          discountTierId: reviewStatus === "approved" ? selectedTier : null,
          monthlyQuota: reviewStatus === "approved" ? quota : 0,
        }),
      });
      if (res.ok) { router.push("/admin/doctors"); router.refresh(); }
    } catch (e) { console.error(e); }
    finally { setIsSubmitting(false); }
  };

  if (isLoading) return <div className="flex items-center justify-center py-32"><Loader2 className="h-8 w-8 animate-spin text-[#32b0b0]" /></div>;
  if (!data) return <div className="flex items-center justify-center py-32"><p className="text-sm text-red-500">Application not found</p></div>;

  const { profile, user, discountTier } = data;
  const sts: Record<string, string> = { pending: "bg-amber-100 text-amber-800", under_review: "bg-blue-100 text-blue-800", approved: "bg-emerald-100 text-emerald-800", rejected: "bg-red-100 text-red-800" };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <button onClick={() => router.back()} className="flex items-center gap-1 text-sm text-slate-400 hover:text-slate-600 mb-3"><ArrowLeft className="h-4 w-4" />Back</button>
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2"><Stethoscope className="h-6 w-6 text-[#32b0b0]" />Dr. {user.firstName} {user.lastName}</h1>
          <span className={`px-3 py-1.5 rounded-full text-xs font-bold ${sts[profile.verificationStatus] || sts.pending}`}>{profile.verificationStatus.replace("_", " ").toUpperCase()}</span>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Professional Info */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Professional Info</h3>
          <div className="flex items-start gap-3"><Award className="h-4 w-4 text-[#32b0b0] mt-0.5 shrink-0" /><div><p className="text-xs text-slate-400">License #</p><p className="text-sm font-mono font-semibold text-slate-700">{profile.medicalLicenseNumber}</p></div></div>
          <div className="flex items-start gap-3"><Stethoscope className="h-4 w-4 text-[#6c3fc2] mt-0.5 shrink-0" /><div><p className="text-xs text-slate-400">Specialization</p><p className="text-sm font-semibold text-slate-700">{profile.specialization}</p></div></div>
          {profile.hospitalOrClinic && <div className="flex items-start gap-3"><Building className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" /><div><p className="text-xs text-slate-400">Hospital</p><p className="text-sm text-slate-700">{profile.hospitalOrClinic}</p></div></div>}
          {profile.yearsOfExperience != null && <div className="flex items-start gap-3"><Calendar className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" /><div><p className="text-xs text-slate-400">Experience</p><p className="text-sm text-slate-700">{profile.yearsOfExperience} yrs</p></div></div>}
          <div className="pt-4 border-t border-slate-50"><p className="text-xs text-slate-400">Contact</p><p className="text-sm text-slate-700">{user.email}</p>{user.phone && <p className="text-sm text-slate-500">{user.phone}</p>}</div>
        </div>

        {/* Documents */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Documents</h3>
          <div className="border border-slate-100 rounded-xl overflow-hidden">
            <div className="px-3 py-2 bg-slate-50 flex items-center justify-between"><span className="text-xs font-semibold text-slate-600 flex items-center gap-1.5"><FileText className="h-3.5 w-3.5" />Medical ID</span><a href={profile.medicalIdUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-[#32b0b0] hover:underline flex items-center gap-1">Open <ExternalLink className="h-3 w-3" /></a></div>
            <div className="relative aspect-video bg-slate-50"><Image src={profile.medicalIdUrl} alt="Medical ID" fill className="object-contain" sizes="400px" /></div>
          </div>
          {profile.licenseDocumentUrl && <div className="border border-slate-100 rounded-xl p-3 flex items-center justify-between"><span className="text-xs font-semibold text-slate-600 flex items-center gap-1.5"><FileText className="h-3.5 w-3.5" />License</span><a href={profile.licenseDocumentUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-[#32b0b0] hover:underline flex items-center gap-1">View <ExternalLink className="h-3 w-3" /></a></div>}
          {profile.additionalDocumentUrl && <div className="border border-slate-100 rounded-xl p-3 flex items-center justify-between"><span className="text-xs font-semibold text-slate-600 flex items-center gap-1.5"><FileText className="h-3.5 w-3.5" />Additional</span><a href={profile.additionalDocumentUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-[#32b0b0] hover:underline flex items-center gap-1">View <ExternalLink className="h-3 w-3" /></a></div>}
          {discountTier && <div className="pt-4 border-t border-slate-50"><p className="text-xs text-slate-400 mb-1">Current Tier: <span className="font-semibold text-[#6c3fc2]">{discountTier.name}</span></p>{discountTier.tiers.map((t, i) => <p key={i} className="text-xs text-slate-500">{t.minQuantity}–{t.maxQuantity ?? "∞"} pcs → {t.discountPercent}% off</p>)}</div>}
        </div>
      </div>

      {/* Review Panel */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-5">
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Review Decision</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div><label className="block text-xs font-semibold text-slate-500 mb-2">Status</label>
            <div className="flex gap-2">
              {(["approved", "under_review", "rejected"] as const).map((s) => {
                const I = { approved: CheckCircle, under_review: AlertCircle, rejected: XCircle }[s];
                const c = { approved: "border-emerald-300 bg-emerald-50 text-emerald-700", under_review: "border-blue-300 bg-blue-50 text-blue-700", rejected: "border-red-300 bg-red-50 text-red-700" }[s];
                return <button key={s} onClick={() => setReviewStatus(s)} className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold transition-all ${reviewStatus === s ? c : "border-slate-200 text-slate-400"}`}><I className="h-3.5 w-3.5" />{s.replace("_", " ")}</button>;
              })}
            </div>
          </div>
          {reviewStatus === "approved" && <div><label className="block text-xs font-semibold text-slate-500 mb-2">Discount Tier</label><select value={selectedTier || ""} onChange={(e) => setSelectedTier(e.target.value || null)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"><option value="">None</option>{tiers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></div>}
        </div>
        {reviewStatus === "approved" && <div><label className="block text-xs font-semibold text-slate-500 mb-2">Monthly Quota (0 = unlimited)</label><input type="number" value={quota} onChange={(e) => setQuota(parseInt(e.target.value) || 0)} min={0} className="w-40 px-3 py-2 text-sm border border-slate-200 rounded-lg" /></div>}
        <div><label className="block text-xs font-semibold text-slate-500 mb-2">Notes</label><textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} placeholder="Review notes..." className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl resize-none" /></div>
        <button onClick={handleReview} disabled={isSubmitting} className="px-6 py-2.5 bg-[#32b0b0] text-white font-semibold text-sm rounded-xl hover:bg-[#2a9999] transition-colors disabled:opacity-50 flex items-center gap-2">{isSubmitting ? <><Loader2 className="h-4 w-4 animate-spin" />Submitting...</> : "Submit Review"}</button>
      </div>
    </div>
  );
}
