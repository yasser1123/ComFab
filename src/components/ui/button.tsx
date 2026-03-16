import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer active:scale-[0.98]",
  {
    variants: {
      variant: {
        default:
          "gradient-primary text-white shadow-gradient hover:opacity-90 focus-visible:ring-[#32b0b0]",
        destructive:
          "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
        outline:
          "border border-[#32b0b0]/40 bg-background text-foreground hover:bg-[#32b0b0]/8 hover:border-[#32b0b0] focus-visible:ring-[#32b0b0]",
        secondary:
          "bg-[#9469ec]/10 text-[#9469ec] hover:bg-[#9469ec]/20 border border-[#9469ec]/20",
        ghost: "hover:bg-[#32b0b0]/8 hover:text-[#1e9090]",
        link: "text-[#32b0b0] underline-offset-4 hover:underline",
        teal: "bg-[#32b0b0] text-white hover:bg-[#2a9696] shadow-teal",
        purple: "bg-[#9469ec] text-white hover:bg-[#7d52d4] shadow-purple",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-8 rounded-lg px-4 text-xs",
        lg: "h-12 rounded-xl px-8 text-base",
        xl: "h-14 rounded-2xl px-10 text-lg",
        icon: "h-10 w-10 rounded-xl",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
