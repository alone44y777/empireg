"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("NexGen Global Error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          background: "#080b14",
          color: "#ffffff",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <main
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "24px",
            boxSizing: "border-box",
          }}
        >
          <section
            style={{
              width: "100%",
              maxWidth: "420px",
              textAlign: "center",
              padding: "32px 24px",
              border: "1px solid #29243f",
              borderRadius: "24px",
              background: "#111522",
              boxSizing: "border-box",
            }}
          >
            <div
              style={{
                fontSize: "48px",
                color: "#a78bfa",
                marginBottom: "16px",
                fontWeight: "bold",
              }}
            >
              N
            </div>

            <h1 style={{ fontSize: "26px", margin: "0 0 14px" }}>
              NexGen Community
            </h1>

            <h2 style={{ fontSize: "19px", color: "#f87171" }}>
              Critical Error
            </h2>

            <p
              style={{
                color: "#a1a1aa",
                fontSize: "14px",
                lineHeight: 1.7,
              }}
            >
              Something unexpected happened. Please try loading the
              application again.
            </p>

            <button
              type="button"
              onClick={() => reset()}
              style={{
                width: "100%",
                marginTop: "20px",
                padding: "14px",
                border: "none",
                borderRadius: "12px",
                background: "#7c3aed",
                color: "white",
                fontSize: "15px",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              Try Again
            </button>

            <a
              href="/"
              style={{
                display: "block",
                marginTop: "16px",
                color: "#c4b5fd",
                textDecoration: "none",
                fontSize: "14px",
              }}
            >
              Return to Home
            </a>

            <p
              style={{
                marginTop: "32px",
                color: "#71717a",
                fontSize: "11px",
                letterSpacing: "2px",
              }}
            >
              POWERED BY EMPIRE TECH ZONE
            </p>
          </section>
        </main>
      </body>
    </html>
  );
}
