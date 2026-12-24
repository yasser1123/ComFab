"use client";

import { useState } from "react";
import { Store, Save, Loader2, ImageIcon, Type } from "lucide-react";
import { Button } from "@/components/atoms/Button";

/**
 * Settings > Store Settings (stub page)
 *
 * Placeholder for store name, logo, and general preferences.
 * No email or notification settings yet.
 */
export default function StoreSettingsPage() {
  const [storeName, setStoreName] = useState("ComFab Medical");
  const [logoUrl, setLogoUrl] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    setSaved(false);
    // Stub — no backend yet, simulate save
    await new Promise((r) => setTimeout(r, 800));
    setIsSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#32b0b0] to-[#2a9494] flex items-center justify-center shadow-sm">
          <Store className="h-4 w-4 text-white" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-800">Store Settings</h2>
          <p className="text-xs text-slate-400">
            Configure your store name and branding
          </p>
        </div>
      </div>

      <div className="space-y-5 max-w-md">
        {/* Store Name */}
        <div>
          <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5">
            <Type className="h-3.5 w-3.5 text-[#32b0b0]" />
            Store Name
          </label>
          <input
            value={storeName}
            onChange={(e) => setStoreName(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all"
          />
        </div>

        {/* Logo URL */}
        <div>
          <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5">
            <ImageIcon className="h-3.5 w-3.5 text-[#32b0b0]" />
            Logo URL
          </label>
          <input
            value={logoUrl}
            onChange={(e) => setLogoUrl(e.target.value)}
            placeholder="https://your-logo-url.com/logo.png"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all"
          />
          {logoUrl && (
            <div className="mt-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={logoUrl}
                alt="Store logo preview"
                className="h-16 object-contain"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
            </div>
          )}
        </div>

        {/* Notification placeholder */}
        <div className="rounded-xl border border-dashed border-slate-200 p-4 bg-slate-50/50">
          <p className="text-sm text-slate-400 text-center">
            📬 Notification & email settings coming soon
          </p>
        </div>

        {/* Save */}
        <div className="pt-2">
          <Button
            variant="teal"
            onClick={handleSave}
            disabled={isSaving}
            className="min-w-[120px]"
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving…
              </>
            ) : saved ? (
              <>
                <Save className="h-4 w-4" />
                Saved ✓
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
