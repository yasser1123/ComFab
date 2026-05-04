"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Stethoscope,
  Loader2,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  Search,
  AlertCircle,
} from "lucide-react";

type Application = {
  profile: {
    id: string;
    medicalLicenseNumber: string;
    specialization: string;
    verificationStatus: string;
    createdAt: string;
  };
  userName: string;
  userEmail: string;
  userImage: string | null;
};

const STATUS_TABS = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "under_review", label: "Under Review" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
];

const statusStyles: Record<string, { bg: string; text: string; icon: React.ElementType }> = {
  pending: { bg: "bg-amber-50", text: "text-amber-700", icon: Clock },
  under_review: { bg: "bg-blue-50", text: "text-blue-700", icon: AlertCircle },
  approved: { bg: "bg-emerald-50", text: "text-emerald-700", icon: CheckCircle },
  rejected: { bg: "bg-red-50", text: "text-red-700", icon: XCircle },
};

export default function DoctorsAdminPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");

  const fetchIdRef = useRef(0);

  useEffect(() => {
    const id = ++fetchIdRef.current;
    fetch(`/api/admin/doctors?status=${activeTab}`)
      .then((r) => r.json())
      .then((data) => {
        if (id === fetchIdRef.current) {
          setApplications(data.applications || []);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        console.error(err);
        if (id === fetchIdRef.current) setIsLoading(false);
      });
  }, [activeTab]);

  const filtered = search
    ? applications.filter(
        (a) =>
          a.userName.toLowerCase().includes(search.toLowerCase()) ||
          a.userEmail.toLowerCase().includes(search.toLowerCase()) ||
          a.profile.specialization.toLowerCase().includes(search.toLowerCase())
      )
    : applications;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-800 flex items-center gap-2">
          <Stethoscope className="h-6 w-6 text-[#32b0b0]" />
          Doctor Applications
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Review and manage doctor verification requests.
        </p>
      </div>

      {/* Status Tabs */}
      <div className="flex gap-2 border-b border-slate-100 pb-0">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2.5 text-sm font-medium rounded-t-lg transition-all border-b-2 ${
              activeTab === tab.key
                ? "border-[#32b0b0] text-[#32b0b0] bg-[#32b0b0]/5"
                : "border-transparent text-slate-400 hover:text-slate-600"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search by name, email, or specialization..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#32b0b0]/20 focus:border-[#32b0b0] outline-none"
        />
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-7 w-7 animate-spin text-[#32b0b0]" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center mb-4">
            <Stethoscope className="h-7 w-7 text-slate-300" />
          </div>
          <p className="text-sm text-slate-400">No applications found.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50/50 text-slate-400 text-xs uppercase tracking-wider">
                <th className="text-left py-3 px-4 font-medium">Doctor</th>
                <th className="text-left py-3 px-4 font-medium">Specialization</th>
                <th className="text-left py-3 px-4 font-medium">License #</th>
                <th className="text-left py-3 px-4 font-medium">Status</th>
                <th className="text-left py-3 px-4 font-medium">Submitted</th>
                <th className="text-right py-3 px-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map((app) => {
                const style = statusStyles[app.profile.verificationStatus] || statusStyles.pending;
                const StatusIcon = style.icon;
                return (
                  <tr key={app.profile.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#32b0b0] to-[#6c3fc2] flex items-center justify-center text-white text-xs font-bold">
                          {app.userName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800">{app.userName}</p>
                          <p className="text-xs text-slate-400">{app.userEmail}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{app.profile.specialization}</td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-500">
                      {app.profile.medicalLicenseNumber}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${style.bg} ${style.text}`}>
                        <StatusIcon className="h-3 w-3" />
                        {app.profile.verificationStatus.replace("_", " ")}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-400">
                      {new Date(app.profile.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link
                        href={`/admin/doctors/${app.profile.id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#32b0b0] bg-[#32b0b0]/10 rounded-lg hover:bg-[#32b0b0]/20 transition-colors"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Review
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
