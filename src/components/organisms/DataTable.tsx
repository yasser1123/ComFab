import * as React from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/atoms/Badge";

/**
 * DataTable — Organism
 *
 * Table with avatars, status badges, and formatted values.
 * Matches Admin_Dashboard.html recent orders table.
 */

export interface DataTableColumn {
  key: string;
  header: string;
  align?: "left" | "right" | "center";
}

export interface DataTableRow {
  id: string;
  avatar?: string;
  cells: Record<string, React.ReactNode>;
}

export interface DataTableProps {
  columns: DataTableColumn[];
  rows: DataTableRow[];
  className?: string;
}

export function DataTable({ columns, rows, className }: DataTableProps) {
  return (
    <div className={cn("bg-[var(--surface-container-lowest)] rounded-3xl overflow-hidden shadow-sm border border-[var(--outline-variant)]/5", className)}>
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-[var(--surface-container-low)]/50">
            {columns.map((col) => (
              <th
                key={col.key}
                className={cn(
                  "px-6 py-4 text-[10px] uppercase tracking-widest font-bold text-[var(--outline)]",
                  col.align === "right" && "text-right",
                  col.align === "center" && "text-center"
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--outline-variant)]/5">
          {rows.map((row) => (
            <tr key={row.id} className="hover:bg-[var(--surface-container-low)] transition-colors">
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={cn(
                    "px-6 py-5",
                    col.align === "right" && "text-right font-bold text-[var(--on-surface)]",
                    col.align === "center" && "text-center"
                  )}
                >
                  {row.cells[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Helper: Status badge cell for DataTable rows.
 */
export function StatusCell({ status }: { status: string }) {
  const variantMap: Record<string, "shipped" | "processing" | "delivered" | "default"> = {
    SHIPPED: "shipped",
    PROCESSING: "processing",
    DELIVERED: "delivered",
    PENDING: "default",
  };

  return (
    <Badge variant={variantMap[status] ?? "default"}>
      {status}
    </Badge>
  );
}

/**
 * Helper: Avatar + name cell for DataTable rows.
 */
export function AvatarCell({ image, name, subtitle }: { image?: string; name: string; subtitle?: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 rounded-full bg-[var(--surface-container-high)] overflow-hidden">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full gradient-primary flex items-center justify-center text-white text-xs font-bold">
            {name[0]?.toUpperCase()}
          </div>
        )}
      </div>
      <div>
        <p className="text-sm font-bold text-[var(--on-surface)]">{name}</p>
        {subtitle && <p className="text-[10px] text-[var(--outline)]">{subtitle}</p>}
      </div>
    </div>
  );
}
