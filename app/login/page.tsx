
"use client";

import { useMemo, useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LockKeyhole, Mail, ArrowRight } from "lucide-react";

export default function LoginPage() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setError(
          error.message === "Invalid login credentials"
            ? "Invalid email or password."
            : error.message
        );
        setLoading(false);
        return;
      }

      router.replace("/dashboard");
      router.refresh();
    } catch {
      setError("Unable to connect. Please try again.");
      setLoading(false);
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#080b14",
        color: "#fff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
      }}
    >
      <div style={{ width: "100%", maxWidth: "420px" }}>
        <div style={{ textAlign: "center", marginBottom: "30px" }}>
          <img
            src="https://files.catbox.moe/fdkpf4.jpg"
            alt="NexGen Community"
            style={{
              width: "76px",
              height: "76px",
              borderRadius: "20px",
              objectFit: "cover",
              margin: "0 auto 16px",
              border: "1px solid #30384d",
            }}
          />

          <h1 style={{ fontSize: "29px", fontWeight: 800, margin: 0 }}>
            NexGen Community
          </h1>

          <p style={{ color: "#929bb0", marginTop: "9px" }}>
            One Platform. Endless Communities.
          </p>
        </div>

        <section
          style={{
            background: "#111827",
            border: "1px solid #263247",
            borderRadius: "20px",
            padding: "28px",
          }}
        >
          <h2 style={{ fontSize: "23px", margin: "0 0 8px" }}>
            Welcome Back
          </h2>

          <p style={{ color: "#929bb0", margin: "0 0 25px", fontSize: "14px" }}>
            Login to your NexGen account.
          </p>

          <form onSubmit={handleLogin}>
            <label style={{ display: "block", marginBottom: "9px" }}>
              Email Address
            </label>

            <div style={{ position: "relative", marginBottom: "20px" }}>
              <Mail
                size={18}
                style={{
                  position: "absolute",
                  left: "13px",
                  top: "15px",
                  color: "#8994aa",
                }}
              />

              <input
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "14px 14px 14px 42px",
                  borderRadius: "10px",
                  border: "1px solid #344158",
                  background: "#0b1220",
                  color: "white",
                  outline: "none",
                  fontSize: "15px",
                }}
              />
            </div>

            <label style={{ display: "block", marginBottom: "9px" }}>
              Password
            </label>

            <div style={{ position: "relative", marginBottom: "12px" }}>
              <LockKeyhole
                size={18}
                style={{
                  position: "absolute",
                  left: "13px",
                  top: "15px",
                  color: "#8994aa",
                }}
              />

              <input
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "14px 14px 14px 42px",
                  borderRadius: "10px",
                  border: "1px solid #344158",
                  background: "#0b1220",
                  color: "white",
                  outline: "none",
                  fontSize: "15px",
                }}
              />
            </div>

            <div style={{ textAlign: "right", marginBottom: "20px" }}>
              <Link
                href="/forgot-password"
                style={{
                  color: "#c4a7ff",
                  fontSize: "13px",
                  textDecoration: "none",
                }}
              >
                Forgot Password?
              </Link>
            </div>

            {error && (
              <div
                role="alert"
                style={{
                  background: "#3b1720",
                  border: "1px solid #71303d",
                  color: "#ffb6c1",
                  padding: "12px",
                  borderRadius: "9px",
                  fontSize: "13px",
                  marginBottom: "18px",
                }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                padding: "15px",
                border: "none",
                borderRadius: "10px",
                background: loading ? "#51417d" : "#7952d8",
                color: "white",
                fontWeight: 700,
                fontSize: "15px",
                cursor: loading ? "not-allowed" : "pointer",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: "9px",
              }}
            >
              {loading ? "Logging in..." : "Login to Account"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <p
            style={{
              textAlign: "center",
              color: "#929bb0",
              fontSize: "14px",
              marginTop: "24px",
            }}
          >
            Don't have an account?{" "}
            <Link
              href="/register"
              style={{ color: "#c4a7ff", textDecoration: "none" }}
            >
              Create Account
            </Link>
          </p>
        </section>

        <p
          style={{
            textAlign: "center",
            color: "#647087",
            fontSize: "12px",
            marginTop: "25px",
          }}
        >
          POWERED BY EMPIRE TECH ZONE
        </p>
      </div>
    </main>
  );
}
