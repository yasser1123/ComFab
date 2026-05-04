"use client";

import { useState, useEffect } from "react";
import { Percent, Loader2, Plus, Trash2, Save, Star } from "lucide-react";

interface Bracket { minQuantity: number; maxQuantity: number | null; discountPercent: number }
interface Tier { id: string; name: string; description: string | null; tiers: Bracket[]; isDefault: boolean; isActive: boolean; createdAt: string }

export default function DiscountTiersPage() {
  const [tiers, setTiers] = useState<Tier[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [isDefault, setIsDefault] = useState(false);
  const [brackets, setBrackets] = useState<Bracket[]>([{ minQuantity: 1, maxQuantity: 10, discountPercent: 5 }]);

  const fetchTiers = () => {
    setIsLoading(true);
    fetch("/api/admin/discount-tiers").then((r) => r.json()).then((d) => setTiers(d.tiers || [])).catch(console.error).finally(() => setIsLoading(false));
  };

  useEffect(fetchTiers, []);

  const resetForm = () => { setName(""); setDesc(""); setIsDefault(false); setBrackets([{ minQuantity: 1, maxQuantity: 10, discountPercent: 5 }]); setEditId(null); setShowForm(false); };

  const startEdit = (t: Tier) => { setEditId(t.id); setName(t.name); setDesc(t.description || ""); setIsDefault(t.isDefault); setBrackets(t.tiers); setShowForm(true); };

  const addBracket = () => { const last = brackets[brackets.length - 1]; setBrackets([...brackets, { minQuantity: (last?.maxQuantity ?? 0) + 1, maxQuantity: null, discountPercent: (last?.discountPercent ?? 0) + 5 }]); };

  const updateBracket = (i: number, field: keyof Bracket, val: number | null) => { const u = [...brackets]; u[i] = { ...u[i], [field]: val }; setBrackets(u); };

  const removeBracket = (i: number) => setBrackets(brackets.filter((_, j) => j !== i));

  const handleSave = async () => {
    if (!name.trim() || brackets.length === 0) return;
    setSaving(true);
    try {
      const body = { name, description: desc || undefined, tiers: brackets, isDefault, isActive: true };
      if (editId) {
        await fetch("/api/admin/discount-tiers", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: editId, ...body }) });
      } else {
        await fetch("/api/admin/discount-tiers", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      }
      resetForm(); fetchTiers();
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this tier?")) return;
    try {
      const res = await fetch("/api/admin/discount-tiers", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
      const data = await res.json();
      if (!res.ok) alert(data.error);
      else fetchTiers();
    } catch (e) { console.error(e); }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 flex items-center gap-2"><Percent className="h-6 w-6 text-[#6c3fc2]" />Discount Tiers</h1>
          <p className="text-slate-500 text-sm mt-1">Configure volume-based discount brackets for doctors.</p>
        </div>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="px-4 py-2.5 bg-[#6c3fc2] text-white text-sm font-semibold rounded-xl hover:bg-[#5a34a3] transition-colors flex items-center gap-2"><Plus className="h-4 w-4" />New Tier</button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-5">
          <h3 className="text-sm font-bold text-slate-800">{editId ? "Edit" : "Create"} Discount Tier</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div><label className="block text-xs font-semibold text-slate-500 mb-1">Name *</label><input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Standard, Premium, VIP" className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" /></div>
            <div><label className="block text-xs font-semibold text-slate-500 mb-1">Description</label><input value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Optional description" className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" /></div>
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={isDefault} onChange={(e) => setIsDefault(e.target.checked)} className="rounded" /><span className="font-medium text-slate-600">Set as default tier for new doctors</span></label>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-2">Discount Brackets</label>
            <div className="space-y-2">
              {brackets.map((b, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input type="number" value={b.minQuantity} onChange={(e) => updateBracket(i, "minQuantity", parseInt(e.target.value) || 1)} min={1} className="w-20 px-2 py-1.5 text-sm border border-slate-200 rounded-lg text-center" placeholder="Min" />
                  <span className="text-xs text-slate-400">to</span>
                  <input type="number" value={b.maxQuantity ?? ""} onChange={(e) => updateBracket(i, "maxQuantity", e.target.value ? parseInt(e.target.value) : null)} className="w-20 px-2 py-1.5 text-sm border border-slate-200 rounded-lg text-center" placeholder="∞" />
                  <span className="text-xs text-slate-400">pieces →</span>
                  <input type="number" value={b.discountPercent} onChange={(e) => updateBracket(i, "discountPercent", parseFloat(e.target.value) || 0)} min={0} max={100} step={0.5} className="w-20 px-2 py-1.5 text-sm border border-slate-200 rounded-lg text-center" />
                  <span className="text-xs text-slate-400">% off</span>
                  {brackets.length > 1 && <button onClick={() => removeBracket(i)} className="p-1 text-red-400 hover:text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>}
                </div>
              ))}
            </div>
            <button onClick={addBracket} className="mt-2 text-xs text-[#6c3fc2] font-semibold hover:underline">+ Add bracket</button>
          </div>

          <div className="flex gap-2">
            <button onClick={handleSave} disabled={saving} className="px-5 py-2 bg-[#32b0b0] text-white text-sm font-semibold rounded-xl hover:bg-[#2a9999] disabled:opacity-50 flex items-center gap-2">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}{editId ? "Update" : "Create"}</button>
            <button onClick={resetForm} className="px-5 py-2 text-slate-500 text-sm font-semibold rounded-xl hover:bg-slate-50 border border-slate-200">Cancel</button>
          </div>
        </div>
      )}

      {/* Tiers List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20"><Loader2 className="h-7 w-7 animate-spin text-[#6c3fc2]" /></div>
      ) : tiers.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center mb-4"><Percent className="h-7 w-7 text-slate-300" /></div>
          <p className="text-sm text-slate-400">No discount tiers configured yet.</p>
          <p className="text-xs text-slate-300 mt-1">Create one to start offering doctor discounts.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {tiers.map((t) => (
            <div key={t.id} className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold text-slate-800">{t.name}</h4>
                  {t.isDefault && <span className="flex items-center gap-0.5 text-[10px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-full"><Star className="h-2.5 w-2.5" />Default</span>}
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => startEdit(t)} className="text-xs text-[#32b0b0] hover:underline font-semibold">Edit</button>
                  <button onClick={() => handleDelete(t.id)} className="p-1 text-red-400 hover:text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
              {t.description && <p className="text-xs text-slate-400 mb-3">{t.description}</p>}
              <div className="space-y-1.5">
                {t.tiers.map((b, i) => (
                  <div key={i} className="flex items-center justify-between text-xs bg-slate-50 rounded-lg px-3 py-1.5">
                    <span className="text-slate-500">{b.minQuantity}–{b.maxQuantity ?? "∞"} pcs</span>
                    <span className="font-bold text-[#6c3fc2]">{b.discountPercent}% off</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
