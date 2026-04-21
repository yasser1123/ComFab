import * as React from "react";
import { cn } from "@/lib/utils";
import { ProgressBar } from "@/components/atoms/ProgressBar";
import type { LucideIcon } from "lucide-react";

/**
 * StatCard — Molecule
 *
 * Dashboard stat card with icon, number, trend%, and progress bar.
 * Matches Admin_Dashboard.html Stitch pattern.
 */

export interface StatCardProps extends React.HTMLAttributes<HTMLDivElement> {
  icon: LucideIcon;
  label: string;
  value: string | number;
  trend?: string;
  trendColor?: "primary" | "secondary";
  progress?: number;
  progressColor?: "primary" | "secondary";
}

const trendColorMap: Record<string, string> = {
  primary: "text-[var(--primary)]",
  secondary: "text-[var(--secondary)]",
};

const iconBgMap: Record<string, string> = {
  primary: "bg-[var(--primary-fixed)]/30",
  secondary: "bg-[var(--secondary-container)]/30",
};

export function StatCard({
  icon: Icon,
  label,
  value,
  trend,
  trendColor = "secondary",
  progress,
  progressColor = "primary",
  className,
  ...props
}: StatCardProps) {
  return (
    <div
      className={cn(
        "bg-[var(--surface-container-lowest)] p-6 rounded-3xl shadow-sm border border-[var(--outline-variant)]/10 flex flex-col justify-between",
        className
      )}
      {...props}
    >
      <div>
        <div className="flex justify-between items-start">
          <span className={cn("p-2 rounded-xl", iconBgMap[trendColor])}>
            <Icon className={cn("h-5 w-5", trendColorMap[trendColor])} />
          </span>
          {trend && (
            <span className={cn("text-xs font-bold", trendColorMap[trendColor])}>
              {trend}
            </span>
          )}
        </div>
        <p className="mt-4 text-[var(--outline)] text-sm font-medium">{label}</p>
        <h4 className="text-2xl font-bold text-[var(--on-surface)]">{value}</h4>
      </div>
      {progress !== undefined && (
        <ProgressBar value={progress} color={progressColor} className="mt-4" />
      )}
    </div>
  );
}
