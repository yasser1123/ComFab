"use client";

import { useState, useEffect } from "react";
import {
  Users, Loader2, Search, ShieldBan, ShieldCheck,
  Mail, Phone, AlertCircle, CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/atoms/Button";

interface Customer {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  isActive: boolean;
  createdAt: string;
  orderCount: number;
}

export default function CustomerSettingsPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/customers")
      .then((r) => r.json())
      .then((d) => setCustomers(d.customers || []))
      .catch(() => setError("Failed to load customers"))
      .finally(() => setIsLoading(false));
  }, []);

  const toggleBlock = async (id: string, block: boolean) => {
    setTogglingId(id);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/admin/settings/customers", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: id, isActive: !block }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      setCustomers((p) => p.map((c) => (c.id === id ? { ...c, isActive: !block } : c)));
      setSuccess(block ? "Customer blocked" : "Customer unblocked");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    } finally {
      setTogglingId(null);
    }
  };

  const filtered = search
    ? customers.filter((c) =>
        `${c.firstName} ${c.lastName} ${c.email}`.toLowerCase().includes(search.toLowerCase())
      )
    : customers;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center shadow-sm">
          <Users className="h-4 w-4 text-white" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-800">Customer Management</h2>
          <p className="text-xs text-slate-400">Block or unblock customer accounts</p>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-600">
          <AlertCircle className="h-4 w-4 shrink-0" />{error}
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-green-50 border border-green-100 text-sm text-green-600">
          <CheckCircle2 className="h-4 w-4 shrink-0" />{success}
        </div>
      )}

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customers..."
          className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none"
        />
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-[#32b0b0]" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-slate-400 text-sm">No customers found</div>
      ) : (
        <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
          {filtered.map((c) => (
            <div
              key={c.id}
              className={`flex items-center justify-between px-4 py-3 rounded-xl border transition-colors ${
                c.isActive ? "border-slate-100 hover:bg-slate-50/50" : "border-red-100 bg-red-50/30"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-sm ${
                  c.isActive ? "bg-gradient-to-br from-violet-500 to-purple-500" : "bg-gradient-to-br from-red-400 to-red-600"
                }`}>
                  {c.firstName?.[0]?.toUpperCase() || "?"}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-slate-700">{c.firstName} {c.lastName}</p>
                    {!c.isActive && (
                      <span className="text-[10px] font-bold text-red-500 bg-red-100 px-1.5 py-0.5 rounded-full">BLOCKED</span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1"><Mail className="h-3 w-3" />{c.email}</span>
                    {c.phone && <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{c.phone}</span>}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">{c.orderCount} orders</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleBlock(c.id, c.isActive)}
                  disabled={togglingId === c.id}
                  className={c.isActive ? "text-red-400 hover:text-red-600 hover:bg-red-50" : "text-green-500 hover:text-green-700 hover:bg-green-50"}
                >
                  {togglingId === c.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : c.isActive ? (
                    <><ShieldBan className="h-4 w-4" /><span className="text-xs">Block</span></>
                  ) : (
                    <><ShieldCheck className="h-4 w-4" /><span className="text-xs">Unblock</span></>
                  )}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
