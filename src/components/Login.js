import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import bcrypt from "bcryptjs";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  const handleSubmit= async(e)=>{
    e.preventDefault();
    setMsg("");
    if (!email || !password) {
      setMsg("Please fill both fields.");
      return;
    }
    try {
      setBusy(true);

      // Get user by email
      const { data, error } = await supabase
        .from("users")
        .select("*")
        .eq("email", email)
        .limit(1)
        .single();

      if (error) {
        console.error("Supabase select error:", error);
        setMsg("Invalid credentials or user not found.");
        setBusy(false);
        return;
      }

      // data.password is the bcrypt hash
      const hash = data.password;
      const passwordMatches = bcrypt.compareSync(password, hash);

      if (!passwordMatches) {
        setMsg("Invalid email or password.");
        setBusy(false);
        return;
      }

      // Login success: you may store a small session flag in localStorage
      // For a real app, use proper secure session tokens.
      localStorage.setItem("myapp_session", JSON.stringify({ id: data.id, name: data.name, email: data.email }));

      setMsg('Login successful. Redirecting...');
      setTimeout(() =>navigate("/main"),1000);
    } 
    catch (err) {
      console.error(err);
      setMsg("An unexpected error occurred.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", background: "linear-gradient(120deg,#dbeafe 0%,#f0f9ff 100%)"}}>
      <div style={{maxWidth:900, width:"90%", display:"grid", gridTemplateColumns:"1fr 1fr", gap:24, background:"#fff", padding:24, borderRadius:12}}>
        <div style={{display:"flex", alignItems:"center", justifyContent:"center"}}>
          <img src="https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=800&auto=format&fit=crop" alt="login" style={{width:"100%", objectFit:"cover", borderRadius:8, maxHeight:300}}/>
        </div>

        <div>
          <h2 style={{margin:0}}>Log in to your account</h2>
          <p style={{color:"#555"}}>Enter your email and password.</p>

          <form onSubmit={handleSubmit} style={{marginTop:12, display:"grid", gap:12}}>
            <div>
              <label style={{display:"block", fontSize:13}}>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e)=>setEmail(e.target.value)}
                placeholder="you@example.com"
                style={{width:"100%", padding:10, borderRadius:8, border:"1px solid #ddd"}}
              />
            </div>

            <div>
              <label style={{display:"block", fontSize:13}}>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e)=>setPassword(e.target.value)}
                placeholder="●●●●●●●"
                style={{width:"100%", padding:10, borderRadius:8, border:"1px solid #ddd"}}
              />
            </div>

            {msg && <div style={{color:"crimson"}}>{msg}</div>}

            <button type="submit" disabled={busy} style={{padding:12, borderRadius:8, background:"#3730a3", color:"#fff", fontWeight:600, border:"none"}}>{busy ? "Logging in..." : "Login"}</button>

            <div style={{fontSize:14}}>
              Don't have an account? <Link to="/signup">Sign up</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
