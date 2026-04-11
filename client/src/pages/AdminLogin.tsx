import { useState } from "react";
import { useLocation } from "wouter";

export default function AdminLogin() {
  const [, navigate] = useLocation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");
      navigate("/admin");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const inp: React.CSSProperties = {
    width: "100%",
    padding: "12px 16px",
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.1)",
    color: "#f5f0e8",
    fontSize: "14px",
    outline: "none",
    transition: "border-color 0.2s",
    boxSizing: "border-box",
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0a061a", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{
        width: "100%", maxWidth: "380px", padding: "48px 40px",
        background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)",
        backdropFilter: "blur(20px)",
      }}>
        <p style={{ fontSize: "9px", letterSpacing: "0.5em", textTransform: "uppercase", color: "#ff4ecd", marginBottom: "24px" }}>
          V Powered Brands
        </p>
        <h1 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: "28px", fontWeight: 300, color: "#f5f0e8", marginBottom: "8px" }}>
          Admin Panel
        </h1>
        <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.35)", marginBottom: "36px" }}>
          Sign in to continue
        </p>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div>
            <label style={{ fontSize: "9px", letterSpacing: "0.3em", textTransform: "uppercase", color: "rgba(255,255,255,0.35)", display: "block", marginBottom: "6px" }}>
              Username
            </label>
            <input
              data-testid="input-username"
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
              style={inp}
              onFocus={e => e.target.style.borderColor = "#ff4ecd"}
              onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.1)"}
            />
          </div>
          <div>
            <label style={{ fontSize: "9px", letterSpacing: "0.3em", textTransform: "uppercase", color: "rgba(255,255,255,0.35)", display: "block", marginBottom: "6px" }}>
              Password
            </label>
            <input
              data-testid="input-password"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              style={inp}
              onFocus={e => e.target.style.borderColor = "#ff4ecd"}
              onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.1)"}
            />
          </div>

          {error && (
            <p style={{ fontSize: "12px", color: "#ff4ecd", background: "rgba(255,78,205,0.08)", padding: "10px 14px", border: "1px solid rgba(255,78,205,0.2)" }}>
              {error}
            </p>
          )}

          <button
            data-testid="button-login"
            type="submit"
            disabled={loading}
            style={{
              marginTop: "8px", padding: "13px",
              background: loading ? "rgba(255,78,205,0.3)" : "linear-gradient(135deg, #ff4ecd, #d066ff)",
              border: "none", color: "#fff",
              fontSize: "10px", letterSpacing: "0.3em", textTransform: "uppercase",
              fontWeight: 600, cursor: loading ? "not-allowed" : "pointer",
            }}
          >
            {loading ? "Signing in…" : "Sign In →"}
          </button>
        </form>
      </div>
    </div>
  );
}
