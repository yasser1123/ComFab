import * as React from "react";
import Link from "next/link";
import Image from "next/image";

/**
 * AuthLayout — Template
 *
 * Split-screen layout for authentication pages (Sign In/Sign Up).
 * Left: Brand narrative / Background mesh. Right: Form area.
 */

export interface AuthLayoutProps {
  children: React.ReactNode;
  heading: string;
  subheading?: string;
}

export function AuthLayout({ children, heading, subheading }: AuthLayoutProps) {
  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-2 bg-mesh overflow-hidden">
      {/* Narrative Side (hidden on small screens usually, but we keep it here as split) */}
      <div className="hidden md:flex flex-col justify-between p-12 lg:p-24 relative">
        <div className="relative z-10">
          <Link href="/" className="text-3xl font-black tracking-tighter text-[var(--primary)] mb-12 inline-block">
            COMFAB.
          </Link>
          <div className="space-y-6 max-w-md mt-12">
            <h1 className="text-4xl lg:text-5xl font-headline font-bold text-[var(--on-surface)] leading-tight">
              Clinical <span className="text-[var(--primary)] italic font-light">Elegance.</span><br />
              Uncompromised Care.
            </h1>
            <p className="text-[var(--on-surface-variant)] text-lg leading-relaxed">
              Log in to manage your orders, track shipments, and access personalized medical garment recommendations.
            </p>
          </div>
        </div>

        {/* Floating elements */}
        <div className="absolute right-20 top-1/3 w-64 h-64 bg-[var(--primary)]/10 rounded-full blur-[80px] animate-gentle-drift" />
        <div className="absolute left-20 bottom-20 w-80 h-80 bg-[var(--secondary)]/10 rounded-full blur-[100px] animate-gentle-drift-reverse" />
      </div>

      {/* Form Side */}
      <div className="flex items-center justify-center p-6 sm:p-12 lg:p-24 bg-white/40 backdrop-blur-[2px]">
        <div className="w-full max-w-md">
          <div className="md:hidden flex justify-center mb-8">
             <Link href="/" className="text-3xl font-black tracking-tighter text-[var(--primary)]">
              COMFAB.
            </Link>
          </div>
          
          <div className="glass-panel rounded-[2.5rem] p-8 sm:p-12 shadow-[0_20px_40px_-15px_rgba(148,105,236,0.1)] border border-white/40 relative overflow-hidden">
            <h2 className="text-3xl font-headline font-bold text-[var(--on-surface)] mb-2 relative z-10">
              {heading}
            </h2>
            {subheading && (
              <p className="text-[var(--on-surface-variant)] font-medium mb-8 relative z-10">
                {subheading}
              </p>
            )}
            
            <div className="relative z-10">
              {children}
            </div>
            
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-[var(--primary)]/10 blur-[40px] rounded-full pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-[var(--secondary)]/10 blur-[40px] rounded-full pointer-events-none" />
          </div>
        </div>
      </div>
    </div>
  );
}
