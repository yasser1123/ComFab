"use client";

import { useState, useEffect } from "react";
import {
  ShieldCheck,
  Loader2,
  Trash2,
  UserPlus,
  Mail,
  AlertCircle,
  CheckCircle2,
  Crown,
} from "lucide-react";
import { Button } from "@/components/atoms/Button";

interface Admin {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  name: string | null;
  image: string | null;
  createdAt: string;
}

export default function AdminUsersPage() {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const fetchAdmins = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/settings/admins");
      const data = await res.json();
      setAdmins(data.admins || []);
    } catch {
      setError("Failed to load admins");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setIsAdding(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch("/api/admin/settings/admins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to promote user");
      }

      setSuccess(`${email} has been promoted to admin`);
      setEmail("");
      fetchAdmins();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsAdding(false);
    }
  };

  const handleRemove = async (adminId: string) => {
    if (!confirm("Are you sure you want to remove this admin?")) return;

    setRemovingId(adminId);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch("/api/admin/settings/admins", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: adminId }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to remove admin");
      }

      setSuccess("Admin removed successfully");
      fetchAdmins();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setRemovingId(null);
    }
  };

  const getDisplayName = (admin: Admin) => {
    if (admin.firstName || admin.lastName) {
      return `${admin.firstName || ""} ${admin.lastName || ""}`.trim();
    }
    return admin.name || admin.email;
  };

  const getInitial = (admin: Admin) => {
    const name = getDisplayName(admin);
    return name[0]?.toUpperCase() || "A";
  };

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-sm">
          <ShieldCheck className="h-4 w-4 text-white" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-800">
            Admin User Management
          </h2>
          <p className="text-xs text-slate-400">
            Add or remove admin role from users
          </p>
        </div>
      </div>

      {/* Error / Success alerts */}
      {error && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-600">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-green-50 border border-green-100 text-sm text-green-600">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {success}
        </div>
      )}

      {/* Add admin form */}
      <form onSubmit={handleAdd} className="flex items-end gap-3">
        <div className="flex-1">
          <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5">
            <Mail className="h-3.5 w-3.5 text-[#32b0b0]" />
            Promote user by email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="user@example.com"
            required
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all"
          />
        </div>
        <Button
          type="submit"
          variant="teal"
          disabled={isAdding || !email.trim()}
          className="min-w-[140px] h-[42px]"
        >
          {isAdding ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Adding…
            </>
          ) : (
            <>
              <UserPlus className="h-4 w-4" />
              Add Admin
            </>
          )}
        </Button>
      </form>

      {/* Admin list */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-[#32b0b0]" />
        </div>
      ) : admins.length === 0 ? (
        <div className="text-center py-12 text-slate-400 text-sm">
          No admin users found
        </div>
      ) : (
        <div className="space-y-2">
          {admins.map((admin) => (
            <div
              key={admin.id}
              className="flex items-center justify-between px-4 py-3 rounded-xl border border-slate-100 hover:bg-slate-50/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                {admin.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={admin.image}
                    alt=""
                    className="w-9 h-9 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm shadow-sm">
                    {getInitial(admin)}
                  </div>
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-slate-700">
                      {getDisplayName(admin)}
                    </p>
                    <Crown className="h-3.5 w-3.5 text-amber-500" />
                  </div>
                  <p className="text-xs text-slate-400">{admin.email}</p>
                </div>
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleRemove(admin.id)}
                disabled={removingId === admin.id}
                className="text-red-400 hover:text-red-600 hover:bg-red-50"
              >
                {removingId === admin.id ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
