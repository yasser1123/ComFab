import * as React from "react";
import { cn } from "@/lib/utils";
import { Input, type InputProps } from "@/components/atoms/Input";

/**
 * FormField — Molecule
 *
 * Label + Input combination matching Stitch Sign_In_Sign_Up.html pattern.
 */

export interface FormFieldProps extends InputProps {
  label: string;
  /** Optional trailing element (e.g. "Forgot password?" link) */
  trailing?: React.ReactNode;
  /** Error message */
  error?: string;
}

const FormField = React.forwardRef<HTMLInputElement, FormFieldProps>(
  ({ label, trailing, error, className, ...inputProps }, ref) => {
    return (
      <div className="space-y-2">
        <div className="flex justify-between items-center ms-1">
          <label className="block text-xs font-bold uppercase tracking-widest text-[var(--on-surface-variant)]">
            {label}
          </label>
          {trailing}
        </div>
        <Input ref={ref} className={cn(error && "ring-2 ring-[var(--error)]/40", className)} {...inputProps} />
        {error && (
          <p className="text-xs text-[var(--error)] ms-1">{error}</p>
        )}
      </div>
    );
  }
);
FormField.displayName = "FormField";

export { FormField };
