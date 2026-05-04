"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Settings,
  ShieldCheck,
  Users,
  Store,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

const settingsTabs = [
  {
    label: "Admin Users",
    href: "/admin/settings/admins",
    icon: ShieldCheck,
    description: "Manage admin access and roles",
  },
  {
    label: "Customer Management",
    href: "/admin/settings/customers",
    icon: Users,
    description: "Block or unblock customers",
  },
  {
    label: "Store Settings",
    href: "/admin/settings",
    icon: Store,
    description: "Store name, logo & preferences",
  },
];

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Settings className="h-6 w-6 text-[#32b0b0]" />
          Settings
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage your store configuration, admin users, and customer access
        </p>
      </div>

      <div className="grid grid-cols-[260px_1fr] gap-6">
        {/* Settings Sidebar */}
        <nav className="space-y-1">
          {settingsTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive =
              pathname === tab.href ||
              (tab.href !== "/admin/settings" &&
                pathname?.startsWith(tab.href));
            const isStoreTab = tab.href === "/admin/settings";
            const storeActive = isStoreTab && pathname === "/admin/settings";

            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                  isActive || storeActive
                    ? "bg-[#32b0b0]/10 text-[#32b0b0] shadow-sm border border-[#32b0b0]/20"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"
                )}
              >
                <div
                  className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
                    isActive || storeActive
                      ? "bg-[#32b0b0] text-white"
                      : "bg-slate-100 text-slate-400 group-hover:bg-slate-200"
                  )}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">{tab.label}</p>
                  <p className="text-[10px] text-slate-400 truncate">
                    {tab.description}
                  </p>
                </div>
                <ChevronRight
                  className={cn(
                    "h-4 w-4 shrink-0 transition-transform",
                    isActive || storeActive
                      ? "text-[#32b0b0]"
                      : "text-slate-300 group-hover:translate-x-0.5"
                  )}
                />
              </Link>
            );
          })}
        </nav>

        {/* Content Area */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 min-h-[400px]">
          {children}
        </div>
      </div>
    </div>
  );
}
