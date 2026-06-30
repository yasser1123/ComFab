"use client";

import { useState, useEffect } from "react";
import {
  Loader2,
  Users,
  Search,
  Mail,
  Phone,
  ShoppingBag,
  Calendar,
} from "lucide-react";

interface Customer {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  role: string;
  isActive: boolean;
  createdAt: string;
  orderCount: number;
  totalSpent: number;
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [togglingId, setTogglingId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/customers")
      .then((res) => res.json())
      .then((data) => setCustomers(data.customers || []))
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  const handleToggleBlock = async (userId: string, currentActive: boolean) => {
    if (!confirm(`Are you sure you want to ${currentActive ? "block" : "unblock"} this customer?`)) {
      return;
    }
    setTogglingId(userId);
    try {
      const res = await fetch("/api/admin/settings/customers", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, isActive: !currentActive }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to update customer status");
      }
      setCustomers((prev) =>
        prev.map((c) => (c.id === userId ? { ...c, isActive: !currentActive } : c))
      );
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error updating customer");
    } finally {
      setTogglingId(null);
    }
  };

  const filtered = search
    ? customers.filter(
        (c) =>
          `${c.firstName} ${c.lastName}`
            .toLowerCase()
            .includes(search.toLowerCase()) ||
          c.email.toLowerCase().includes(search.toLowerCase()) ||
          (c.phone && c.phone.includes(search))
      )
    : customers;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="h-8 w-8 animate-spin text-[#32b0b0]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Customer Management
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {customers.length} registered customers
          </p>
        </div>
      </div>

      {/* Search */}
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

      {/* Customer Table */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center">
          <Users className="h-12 w-12 text-slate-200 mx-auto mb-3" />
          <p className="text-slate-500">No customers found</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-100">
                  <th className="text-left px-6 py-4">Customer</th>
                  <th className="text-left px-6 py-4">Contact</th>
                  <th className="text-center px-6 py-4">Orders</th>
                  <th className="text-right px-6 py-4">Total Spent</th>
                  <th className="text-left px-6 py-4">Status</th>
                  <th className="text-left px-6 py-4">Joined</th>
                  <th className="text-right px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((customer) => (
                  <tr
                    key={customer.id}
                    className="hover:bg-slate-50/50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm shadow-sm">
                          {customer.firstName[0]?.toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-700">
                            {customer.firstName} {customer.lastName}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-0.5">
                        <p className="text-xs text-slate-500 flex items-center gap-1.5">
                          <Mail className="h-3 w-3" />
                          {customer.email}
                        </p>
                        {customer.phone && (
                          <p className="text-xs text-slate-400 flex items-center gap-1.5">
                            <Phone className="h-3 w-3" />
                            {customer.phone}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 text-xs font-semibold text-slate-600">
                        <ShoppingBag className="h-3 w-3" />
                        {customer.orderCount}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-sm font-semibold text-slate-700">
                        {customer.totalSpent > 0
                          ? `${Number(customer.totalSpent).toLocaleString("en-US")} EGP`
                          : "—"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          customer.isActive
                            ? "bg-green-50 text-green-600"
                            : "bg-red-50 text-red-600"
                        }`}
                      >
                        {customer.isActive ? "Active" : "Blocked"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(customer.createdAt).toLocaleDateString(
                          "en-US",
                          {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          }
                        )}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleToggleBlock(customer.id, customer.isActive)}
                        disabled={togglingId === customer.id}
                        className={`px-3 py-1 rounded-xl text-xs font-semibold border transition-all ${
                          customer.isActive
                            ? "text-red-600 border-red-200 hover:bg-red-50"
                            : "text-green-600 border-green-200 hover:bg-green-50"
                        }`}
                      >
                        {togglingId === customer.id ? (
                          <Loader2 className="h-3 w-3 animate-spin mx-auto" />
                        ) : customer.isActive ? (
                          "Block"
                        ) : (
                          "Unblock"
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
