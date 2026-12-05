
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { User, Mail, LockKeyhole, ArrowRight } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const supabase = createClient();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      setLoading(false);
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name.trim()
        }
      }
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    if (data.session) {
      router.push("/dashboard");
      router.refresh();
    } else {
      setMessage("Account created! Please check your email to verify your account.");
    }

    setLoading(false);
  }

  const field = {
    width: "100%",
    padding: "15px 12px",
    background: "transparent",
    border: 0,
    outline: 0,
    color: "white"
  } as const;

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
        maxWidth: 450,
        background: "#121827",
        border: "1px solid #293248",
        borderRadius: 22,
        padding: 30
      }}>
        <div style={{textAlign:"center", marginBottom:25}}>
          <img
            src="https://files.catbox.moe/fdkpf4.jpg"
            alt="NexGen Logo"
            style={{
              width:65,height:65,borderRadius:18,
              objectFit:"cover",margin:"0 auto 15px"
            }}
          />
          <h1 style={{fontSize:27,fontWeight:900}}>
            Join <span style={{color:"#c084fc"}}>NexGen</span>
          </h1>
          <p style={{color:"#929bb0",fontSize:13,marginTop:9}}>
            Create your community account
          </p>
        </div>

        <form onSubmit={handleRegister}>
          <label>Full Name</label>
          <div style={{
            display:"flex",alignItems:"center",gap:10,
            background:"#080d19",border:"1px solid #30394d",
            borderRadius:11,padding:"0 12px",margin:"8px 0 17px"
          }}>
            <User color="#a78bfa" size={18}/>
            <input
              required
              value={name}
              onChange={e=>setName(e.target.value)}
              placeholder="Enter your name"
              style={field}
            />
          </div>

          <label>Email Address</label>
          <div style={{
            display:"flex",alignItems:"center",gap:10,
            background:"#080d19",border:"1px solid #30394d",
            borderRadius:11,padding:"0 12px",margin:"8px 0 17px"
          }}>
            <Mail color="#a78bfa" size={18}/>
            <input
              type="email"
              required
              value={email}
              onChange={e=>setEmail(e.target.value)}
              placeholder="Enter your email"
              style={field}
            />
          </div>

          <label>Password</label>
          <div style={{
            display:"flex",alignItems:"center",gap:10,
            background:"#080d19",border:"1px solid #30394d",
            borderRadius:11,padding:"0 12px",margin:"8px 0 20px"
          }}>
            <LockKeyhole color="#a78bfa" size={18}/>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={e=>setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              style={field}
            />
          </div>

          {error && (
            <p style={{color:"#fb7185",fontSize:13,marginBottom:15}}>
              {error}
            </p>
          )}

          {message && (
            <p style={{color:"#86efac",fontSize:13,marginBottom:15}}>
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width:"100%",padding:15,border:0,borderRadius:11,
              background:"linear-gradient(100deg,#9333ea,#2563eb)",
              color:"white",fontWeight:800,
              opacity:loading ? .7 : 1
            }}
          >
            {loading ? "Creating Account..." : "Create Account"}
            {!loading && <ArrowRight size={16} style={{display:"inline",marginLeft:8}}/>}
          </button>
        </form>

        <p style={{
          textAlign:"center",fontSize:13,
          color:"#929bb0",marginTop:23
        }}>
          Already have an account?{" "}
          <Link href="/login" style={{color:"#c084fc",fontWeight:700}}>
            Login
          </Link>
        </p>

        <p style={{
          textAlign:"center",fontSize:11,
          color:"#667085",marginTop:25
        }}>
          POWERED BY EMPIRE TECH ZONE
        </p>
      </div>
    </main>
  );
}
