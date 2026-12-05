
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LockKeyhole, Mail, ArrowRight } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <main style={{
      minHeight: "100vh",
      background: "#080b14",
      color: "white",
      display: "grid",
      placeItems: "center",
      padding: 20
    }}>
      <div style={{
        width: "100%",
        maxWidth: 430,
        background: "#121827",
        border: "1px solid #293248",
        borderRadius: 22,
        padding: 30,
        boxShadow: "0 20px 70px #0008"
      }}>
        <div style={{textAlign:"center", marginBottom:28}}>
          <img
            src="https://files.catbox.moe/fdkpf4.jpg"
            alt="NexGen Logo"
            style={{
              width:65, height:65, borderRadius:18,
              objectFit:"cover", margin:"0 auto 17px"
            }}
          />
          <h1 style={{fontSize:27,fontWeight:900}}>
            Welcome <span style={{color:"#c084fc"}}>Back</span>
          </h1>
          <p style={{color:"#929bb0",fontSize:13,marginTop:9}}>
            Sign in to your NexGen Community account
          </p>
        </div>

        <form onSubmit={handleLogin}>
          <label style={{fontSize:13}}>Email Address</label>
          <div style={{
            display:"flex",alignItems:"center",gap:10,
            background:"#080d19",border:"1px solid #30394d",
            borderRadius:11,padding:"0 13px",margin:"9px 0 19px"
          }}>
            <Mail size={18} color="#a78bfa"/>
            <input
              type="email"
              required
              value={email}
              onChange={e=>setEmail(e.target.value)}
              placeholder="Enter your email"
              style={{
                width:"100%",padding:"15px 0",background:"transparent",
                border:0,outline:0,color:"white"
              }}
            />
          </div>

          <label style={{fontSize:13}}>Password</label>
          <div style={{
            display:"flex",alignItems:"center",gap:10,
            background:"#080d19",border:"1px solid #30394d",
            borderRadius:11,padding:"0 13px",margin:"9px 0 19px"
          }}>
            <LockKeyhole size={18} color="#a78bfa"/>
            <input
              type="password"
              required
              value={password}
              onChange={e=>setPassword(e.target.value)}
              placeholder="Enter your password"
              style={{
                width:"100%",padding:"15px 0",background:"transparent",
                border:0,outline:0,color:"white"
              }}
            />
          </div>

          {error && (
            <p style={{
              color:"#fb7185",fontSize:13,
              marginBottom:15,wordBreak:"break-word"
            }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width:"100%",padding:15,border:0,borderRadius:11,
              background:"linear-gradient(100deg,#9333ea,#2563eb)",
              color:"white",fontWeight:800,cursor:"pointer",
              opacity:loading ? 0.7 : 1
            }}
          >
            {loading ? "Signing in..." : "Login to Account"}
            {!loading && <ArrowRight size={16} style={{display:"inline",marginLeft:8}}/>}
          </button>
        </form>

        <p style={{
          textAlign:"center",fontSize:13,color:"#929bb0",marginTop:23
        }}>
          Don't have an account?{" "}
          <Link href="/register" style={{color:"#c084fc",fontWeight:700}}>
            Create Account
          </Link>
        </p>

        <div style={{
          textAlign:"center",fontSize:11,color:"#667085",marginTop:27
        }}>
          POWERED BY EMPIRE TECH ZONE
        </div>
      </div>
    </main>
  );
  }
      
