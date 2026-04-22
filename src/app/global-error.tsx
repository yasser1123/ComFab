"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global error:", error);
  }, [error]);

  return (
    <html lang="ar" dir="rtl">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f8f9fc",
          fontFamily:
            'Inter, "Noto Sans Arabic", system-ui, -apple-system, sans-serif',
        }}
      >
        <div style={{ textAlign: "center", padding: "2rem", maxWidth: "28rem" }}>
          {/* Error Icon */}
          <div
            style={{
              width: "5rem",
              height: "5rem",
              borderRadius: "50%",
              background: "linear-gradient(135deg, #6c3fc2 0%, #865add 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 2rem",
              boxShadow: "0 4px 24px rgba(108, 63, 194, 0.25)",
            }}
          >
            <span style={{ fontSize: "2rem" }}>⚠️</span>
          </div>

          <h1
            style={{
              fontSize: "1.5rem",
              fontWeight: 800,
              color: "#191c1e",
              marginBottom: "0.75rem",
              fontFamily: 'Manrope, "Noto Sans Arabic", system-ui, sans-serif',
            }}
          >
            حدث خطأ غير متوقع
          </h1>
          <p
            style={{
              color: "#4a4453",
              lineHeight: 1.7,
              marginBottom: "2rem",
              fontSize: "0.95rem",
            }}
          >
            نعتذر عن هذا الخطأ. يرجى المحاولة مرة أخرى أو العودة إلى الصفحة
            الرئيسية.
          </p>

          <div
            style={{
              display: "flex",
              gap: "0.75rem",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <button
              onClick={() => reset()}
              style={{
                background: "linear-gradient(135deg, #6c3fc2, #865add)",
                color: "white",
                border: "none",
                padding: "0.75rem 1.5rem",
                borderRadius: "9999px",
                fontWeight: 700,
                fontSize: "0.875rem",
                cursor: "pointer",
                boxShadow: "0 4px 16px rgba(108, 63, 194, 0.2)",
              }}
            >
              حاول مرة أخرى
            </button>
            <Link
              href="/"
              style={{
                background: "rgba(255,255,255,0.5)",
                color: "#6c3fc2",
                border: "1px solid rgba(204, 195, 213, 0.3)",
                padding: "0.75rem 1.5rem",
                borderRadius: "9999px",
                fontWeight: 700,
                fontSize: "0.875rem",
                textDecoration: "none",
                cursor: "pointer",
              }}
            >
              الصفحة الرئيسية
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
