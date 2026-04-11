import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import {
  BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer,
  Tooltip, XAxis, YAxis, LineChart, Line, CartesianGrid
} from "recharts";
import {
  LayoutDashboard, Ticket, Users, FileText, Calendar,
  LogOut, ChevronRight, Plus, Pencil, Trash2, X, Check,
  TrendingUp, DollarSign, TicketCheck, UserCheck, BarChart2,
  Eye, MousePointerClick, ShoppingCart, Percent,
  ScanLine, Mail, Download, MessageSquare, Reply, Circle
} from "lucide-react";

/* ── helpers ── */
const fmt$ = (cents: number) => `$${(cents / 100).toLocaleString()}`;
const fmtDate = (s: string | null | undefined) => s ? new Date(s).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—";

const PINK = "#ff4ecd";
const VIOLET = "#d066ff";
const SOFT = "#ff7be5";
const BG = "#0a061a";
const PANEL = "rgba(255,255,255,0.03)";
const BORDER = "rgba(255,255,255,0.07)";
const TEXT = "#f5f0e8";
const MUTED = "rgba(255,255,255,0.4)";
const TIER_COLORS: Record<string, string> = { General: PINK, VIP: VIOLET, Patron: SOFT };
const STATUS_COLORS: Record<string, string> = { paid: "#4ade80", pending: "#facc15", used: "#818cf8", cancelled: "#f87171" };

/* ── shared input style ── */
const inp = (focus = false): React.CSSProperties => ({
  width: "100%", padding: "10px 14px",
  background: "rgba(255,255,255,0.04)",
  border: `1px solid ${focus ? PINK : BORDER}`,
  color: TEXT, fontSize: "13px", outline: "none",
  boxSizing: "border-box", transition: "border-color .2s",
});

/* ── Modal wrapper ── */
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999, padding: "20px" }}>
      <div style={{ background: "#120a28", border: `1px solid ${BORDER}`, width: "100%", maxWidth: "600px", maxHeight: "90vh", overflowY: "auto", padding: "32px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
          <h3 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: "22px", fontWeight: 300, color: TEXT }}>{title}</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: MUTED }}><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ── Stat card ── */
function StatCard({ icon: Icon, label, value, sub, color }: { icon: any; label: string; value: string; sub?: string; color: string }) {
  return (
    <div style={{ background: PANEL, border: `1px solid ${BORDER}`, padding: "24px", flex: "1 1 200px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "16px" }}>
        <p style={{ fontSize: "9px", letterSpacing: "0.3em", textTransform: "uppercase", color: MUTED }}>{label}</p>
        <div style={{ width: 32, height: 32, borderRadius: "50%", background: `${color}18`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon size={14} style={{ color }} />
        </div>
      </div>
      <p style={{ fontFamily: "Cormorant Garamond, serif", fontSize: "36px", fontWeight: 300, color: TEXT, lineHeight: 1 }}>{value}</p>
      {sub && <p style={{ fontSize: "11px", color: MUTED, marginTop: "6px" }}>{sub}</p>}
    </div>
  );
}

/* ─────────────────────────────────── DASHBOARD ─── */
function Dashboard({ stats }: { stats: any }) {
  if (!stats) return <p style={{ color: MUTED, padding: "40px" }}>Loading…</p>;

  const tierData = Object.entries(stats.byTier || {}).map(([name, value]) => ({ name, value }));
  const revenueData = Object.entries(stats.revenueByTier || {}).map(([name, value]) => ({ name, value: (value as number) / 100 }));
  const statusData = Object.entries(stats.byStatus || {}).filter(([, v]) => (v as number) > 0).map(([name, value]) => ({ name, value }));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Stat cards */}
      <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
        <StatCard icon={TicketCheck} label="Tickets Sold" value={String(stats.totalTickets)} sub={`${stats.totalOrders} orders`} color={PINK} />
        <StatCard icon={DollarSign} label="Total Revenue" value={fmt$(stats.totalRevenue)} sub="from paid orders" color={VIOLET} />
        <StatCard icon={UserCheck} label="Attendees" value={String(stats.totalAttendees)} sub="registered" color={SOFT} />
        <StatCard icon={TrendingUp} label="Paid Orders" value={String(stats.byStatus?.paid || 0)} sub="completed" color="#4ade80" />
      </div>

      {/* Charts row */}
      <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
        {/* Tickets by tier — bar */}
        <div style={{ flex: "1 1 300px", background: PANEL, border: `1px solid ${BORDER}`, padding: "24px" }}>
          <p style={{ fontSize: "9px", letterSpacing: "0.3em", textTransform: "uppercase", color: MUTED, marginBottom: "20px" }}>Tickets by Tier</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={tierData} barSize={32}>
              <XAxis dataKey="name" tick={{ fill: MUTED, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: MUTED, fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "#1a0f35", border: `1px solid ${BORDER}`, color: TEXT, fontSize: 12 }} />
              <Bar dataKey="value" radius={[2, 2, 0, 0]}>
                {tierData.map((entry, i) => <Cell key={i} fill={TIER_COLORS[entry.name] || PINK} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Revenue by tier — bar */}
        <div style={{ flex: "1 1 300px", background: PANEL, border: `1px solid ${BORDER}`, padding: "24px" }}>
          <p style={{ fontSize: "9px", letterSpacing: "0.3em", textTransform: "uppercase", color: MUTED, marginBottom: "20px" }}>Revenue by Tier ($)</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={revenueData} barSize={32}>
              <XAxis dataKey="name" tick={{ fill: MUTED, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: MUTED, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`} />
              <Tooltip contentStyle={{ background: "#1a0f35", border: `1px solid ${BORDER}`, color: TEXT, fontSize: 12 }} formatter={(v: any) => [`$${v}`, "Revenue"]} />
              <Bar dataKey="value" radius={[2, 2, 0, 0]}>
                {revenueData.map((entry, i) => <Cell key={i} fill={TIER_COLORS[entry.name] || VIOLET} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Status donut */}
        <div style={{ flex: "0 1 220px", background: PANEL, border: `1px solid ${BORDER}`, padding: "24px" }}>
          <p style={{ fontSize: "9px", letterSpacing: "0.3em", textTransform: "uppercase", color: MUTED, marginBottom: "20px" }}>By Status</p>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={statusData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" paddingAngle={3}>
                {statusData.map((entry, i) => <Cell key={i} fill={STATUS_COLORS[entry.name] || PINK} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "#1a0f35", border: `1px solid ${BORDER}`, color: TEXT, fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "center" }}>
            {statusData.map((d, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: STATUS_COLORS[d.name] || PINK }} />
                <span style={{ fontSize: "10px", color: MUTED, textTransform: "capitalize" }}>{d.name} ({d.value as number})</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent tickets */}
      {stats.recentTickets?.length > 0 && (
        <div style={{ background: PANEL, border: `1px solid ${BORDER}`, padding: "24px" }}>
          <p style={{ fontSize: "9px", letterSpacing: "0.3em", textTransform: "uppercase", color: MUTED, marginBottom: "16px" }}>Recent Orders</p>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {["Session", "Tier", "Qty", "Amount", "Status", "Date"].map(h => (
                  <th key={h} style={{ textAlign: "left", fontSize: "9px", letterSpacing: "0.2em", textTransform: "uppercase", color: MUTED, paddingBottom: "10px", fontWeight: 400 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stats.recentTickets.map((t: any) => (
                <tr key={t.id} style={{ borderTop: `1px solid ${BORDER}` }}>
                  <td style={{ padding: "10px 0", fontSize: "11px", color: MUTED, fontFamily: "monospace" }}>{t.stripe_session_id?.slice(-8) || t.id?.slice(-8)}</td>
                  <td style={{ padding: "10px 8px", fontSize: "12px", color: TIER_COLORS[t.tier] || TEXT }}>{t.tier}</td>
                  <td style={{ padding: "10px 8px", fontSize: "12px", color: TEXT }}>{t.quantity}</td>
                  <td style={{ padding: "10px 8px", fontSize: "12px", color: TEXT }}>{fmt$(t.total_paid)}</td>
                  <td style={{ padding: "10px 8px" }}>
                    <span style={{ fontSize: "10px", padding: "2px 8px", background: `${STATUS_COLORS[t.status] || PINK}22`, color: STATUS_COLORS[t.status] || PINK, textTransform: "capitalize" }}>{t.status}</span>
                  </td>
                  <td style={{ padding: "10px 0", fontSize: "11px", color: MUTED }}>{fmtDate(t.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────── TICKETS ─── */
function TestFlowPanel() {
  const [email,    setEmail]    = useState("");
  const [tier,     setTier]     = useState("VIP");
  const [qty,      setQty]      = useState(1);
  const [fname,    setFname]    = useState("Junior");
  const [lname,    setLname]    = useState("Test");
  const [running,  setRunning]  = useState(false);
  const [result,   setResult]   = useState<any>(null);

  const run = async () => {
    if (!email) return;
    setRunning(true); setResult(null);
    try {
      const res  = await fetch("/api/admin/test-ticket-flow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, tier, quantity: qty, firstName: fname, lastName: lname }),
      });
      const data = await res.json();
      setResult({ ok: res.ok, ...data });
    } catch (e: any) {
      setResult({ ok: false, error: e.message });
    } finally {
      setRunning(false);
    }
  };

  return (
    <div style={{ background: "rgba(251,191,36,0.05)", border: "1px solid rgba(251,191,36,0.25)", padding: "20px 24px", marginBottom: 28 }}>
      <p style={{ fontSize: 10, letterSpacing: "0.3em", textTransform: "uppercase", color: "#fbbf24", marginBottom: 12 }}>
        🧪 Test du workflow post-paiement
      </p>
      <p style={{ fontSize: 12, color: MUTED, marginBottom: 16, lineHeight: 1.6 }}>
        Simule un paiement Stripe réussi : crée un ticket en DB, génère un QR code et envoie un vrai email de confirmation.
      </p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 12 }}>
        <input placeholder="Email destinataire" value={email} onChange={e => setEmail(e.target.value)}
          style={{ flex: "2 1 200px", padding: "9px 12px", background: "rgba(255,255,255,0.04)", border: `1px solid ${BORDER}`, color: TEXT, fontSize: 12 }} />
        <input placeholder="Prénom" value={fname} onChange={e => setFname(e.target.value)}
          style={{ flex: "1 1 100px", padding: "9px 12px", background: "rgba(255,255,255,0.04)", border: `1px solid ${BORDER}`, color: TEXT, fontSize: 12 }} />
        <input placeholder="Nom" value={lname} onChange={e => setLname(e.target.value)}
          style={{ flex: "1 1 100px", padding: "9px 12px", background: "rgba(255,255,255,0.04)", border: `1px solid ${BORDER}`, color: TEXT, fontSize: 12 }} />
        <select value={tier} onChange={e => setTier(e.target.value)}
          style={{ padding: "9px 12px", background: "#1a1030", border: `1px solid ${BORDER}`, color: TEXT, fontSize: 12 }}>
          <option value="General">General ($65)</option>
          <option value="VIP">VIP ($125)</option>
        </select>
        <select value={qty} onChange={e => setQty(Number(e.target.value))}
          style={{ padding: "9px 12px", background: "#1a1030", border: `1px solid ${BORDER}`, color: TEXT, fontSize: 12 }}>
          {[1,2,3,4].map(n => <option key={n} value={n}>×{n}</option>)}
        </select>
        <button onClick={run} disabled={running || !email}
          style={{ padding: "9px 20px", background: running ? "rgba(251,191,36,0.15)" : "#fbbf24", border: "none", color: "#000", fontSize: 11, fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", cursor: running ? "not-allowed" : "pointer" }}>
          {running ? "Envoi…" : "Lancer le test"}
        </button>
      </div>
      {result && (
        <div style={{ padding: "12px 16px", background: result.ok ? "rgba(34,197,94,0.08)" : "rgba(239,68,68,0.08)", border: `1px solid ${result.ok ? "rgba(34,197,94,0.3)" : "rgba(239,68,68,0.3)"}`, fontSize: 12 }}>
          {result.ok ? (
            <>
              <p style={{ color: "#22c55e", margin: "0 0 6px", fontWeight: 700 }}>✅ Succès</p>
              <p style={{ color: MUTED, margin: "0 0 4px" }}>Email envoyé : {result.emailSent ? "✅ oui" : "❌ non (SENDGRID_API_KEY manquant?)"}</p>
              <p style={{ color: MUTED, margin: "0 0 4px" }}>Ticket ID : <code style={{ color: TEXT }}>{result.ticketId}</code></p>
              <p style={{ color: MUTED, margin: 0 }}>Wallet : <a href={result.walletUrl} target="_blank" rel="noreferrer" style={{ color: PINK }}>{result.walletUrl}</a></p>
            </>
          ) : (
            <p style={{ color: "#f87171", margin: 0 }}>❌ Erreur : {result.error || result.message}</p>
          )}
        </div>
      )}
    </div>
  );
}

function TicketsSection() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/tickets").then(r => r.json()).then(d => { setTickets(d); setLoading(false); });
  }, []);

  const updateStatus = async (id: string, status: string) => {
    await fetch(`/api/admin/tickets/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    setTickets(prev => prev.map(t => t.id === id ? { ...t, status } : t));
  };

  const filtered = filter === "all" ? tickets : tickets.filter(t => t.status === filter);

  return (
    <div>
      <TestFlowPanel />
      <div style={{ display: "flex", gap: "8px", marginBottom: "24px", flexWrap: "wrap" }}>
        {["all", "paid", "used", "pending", "cancelled"].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: "6px 16px", border: `1px solid ${filter === f ? PINK : BORDER}`,
            background: filter === f ? `${PINK}18` : "transparent",
            color: filter === f ? PINK : MUTED, fontSize: "10px", letterSpacing: "0.2em",
            textTransform: "capitalize", cursor: "pointer",
          }}>{f} {filter === f && `(${filtered.length})`}</button>
        ))}
      </div>

      {loading ? <p style={{ color: MUTED }}>Loading…</p> : (
        <div style={{ background: PANEL, border: `1px solid ${BORDER}`, overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "700px" }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${BORDER}` }}>
                {["Name", "Email", "Tier", "Qty", "Amount", "Org", "Status", "Date", ""].map(h => (
                  <th key={h} style={{ textAlign: "left", fontSize: "9px", letterSpacing: "0.2em", textTransform: "uppercase", color: MUTED, padding: "14px 12px", fontWeight: 400 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(t => (
                <tr key={t.id} style={{ borderTop: `1px solid ${BORDER}` }}>
                  <td style={{ padding: "12px", fontSize: "13px", color: TEXT }}>{t.first_name} {t.last_name}</td>
                  <td style={{ padding: "12px", fontSize: "12px", color: MUTED }}>{t.email}</td>
                  <td style={{ padding: "12px", fontSize: "12px", color: TIER_COLORS[t.tier] || TEXT }}>{t.tier}</td>
                  <td style={{ padding: "12px", fontSize: "12px", color: TEXT }}>{t.quantity}</td>
                  <td style={{ padding: "12px", fontSize: "12px", color: TEXT }}>{fmt$(t.total_paid)}</td>
                  <td style={{ padding: "12px", fontSize: "12px", color: MUTED }}>{t.organization || "—"}</td>
                  <td style={{ padding: "12px" }}>
                    <span style={{ fontSize: "10px", padding: "2px 8px", background: `${STATUS_COLORS[t.status] || PINK}22`, color: STATUS_COLORS[t.status] || PINK, textTransform: "capitalize" }}>{t.status}</span>
                  </td>
                  <td style={{ padding: "12px", fontSize: "11px", color: MUTED }}>{fmtDate(t.created_at)}</td>
                  <td style={{ padding: "12px" }}>
                    <select
                      value={t.status}
                      onChange={e => updateStatus(t.id, e.target.value)}
                      style={{ background: "#0a061a", border: `1px solid ${BORDER}`, color: MUTED, fontSize: "10px", padding: "4px 8px", cursor: "pointer" }}
                    >
                      {["paid", "used", "pending", "cancelled"].map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={9} style={{ padding: "40px", textAlign: "center", color: MUTED, fontSize: "13px" }}>No tickets found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────── USERS ─── */
function UsersSection() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/users").then(r => r.json()).then(d => { setUsers(d); setLoading(false); });
  }, []);

  return (
    <div style={{ background: PANEL, border: `1px solid ${BORDER}`, overflowX: "auto" }}>
      {loading ? <p style={{ color: MUTED, padding: "40px" }}>Loading…</p> : (
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "600px" }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${BORDER}` }}>
              {["Name", "Email", "Phone", "Orders", "Total Spent", "Joined"].map(h => (
                <th key={h} style={{ textAlign: "left", fontSize: "9px", letterSpacing: "0.2em", textTransform: "uppercase", color: MUTED, padding: "14px 12px", fontWeight: 400 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} style={{ borderTop: `1px solid ${BORDER}` }}>
                <td style={{ padding: "12px", fontSize: "13px", color: TEXT }}>{u.first_name || "—"} {u.last_name || ""}</td>
                <td style={{ padding: "12px", fontSize: "12px", color: MUTED }}>{u.email}</td>
                <td style={{ padding: "12px", fontSize: "12px", color: MUTED }}>{u.phone || "—"}</td>
                <td style={{ padding: "12px", fontSize: "12px", color: TEXT }}>{u.ticket_count}</td>
                <td style={{ padding: "12px", fontSize: "12px", color: "#4ade80" }}>{fmt$(u.total_spent || 0)}</td>
                <td style={{ padding: "12px", fontSize: "11px", color: MUTED }}>{fmtDate(u.created_at)}</td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr><td colSpan={6} style={{ padding: "40px", textAlign: "center", color: MUTED }}>No users yet.</td></tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}

/* ─────────────────────────────────── BLOG ─── */
function BlogSection() {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<null | "new" | any>(null);
  const [form, setForm] = useState({ title: "", slug: "", excerpt: "", content: "", author: "V Powered Brands", status: "draft", tags: "", imageUrl: "" });
  const [saving, setSaving] = useState(false);

  const load = () => fetch("/api/admin/blog").then(r => r.json()).then(d => { setPosts(d); setLoading(false); });
  useEffect(() => { load(); }, []);

  const openNew = () => {
    setForm({ title: "", slug: "", excerpt: "", content: "", author: "V Powered Brands", status: "draft", tags: "", imageUrl: "" });
    setModal("new");
  };
  const openEdit = (p: any) => {
    setForm({ title: p.title, slug: p.slug, excerpt: p.excerpt || "", content: p.content, author: p.author || "", status: p.status, tags: p.tags || "", imageUrl: p.image_url || "" });
    setModal(p);
  };

  const save = async () => {
    setSaving(true);
    const isNew = modal === "new";
    const url = isNew ? "/api/admin/blog" : `/api/admin/blog/${modal.id}`;
    const method = isNew ? "POST" : "PATCH";
    await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    await load();
    setModal(null);
    setSaving(false);
  };

  const del = async (id: string) => {
    if (!confirm("Delete this post?")) return;
    await fetch(`/api/admin/blog/${id}`, { method: "DELETE" });
    setPosts(prev => prev.filter(p => p.id !== id));
  };

  const F = (key: string, label: string, type = "text", multi = false) => (
    <div style={{ marginBottom: "14px" }}>
      <label style={{ fontSize: "9px", letterSpacing: "0.3em", textTransform: "uppercase", color: MUTED, display: "block", marginBottom: "6px" }}>{label}</label>
      {multi
        ? <textarea value={(form as any)[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
            rows={8} style={{ ...inp(), resize: "vertical" }} />
        : <input type={type} value={(form as any)[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} style={inp()} />
      }
    </div>
  );

  return (
    <div>
      <button onClick={openNew} style={{ marginBottom: "20px", padding: "10px 20px", background: `${PINK}22`, border: `1px solid ${PINK}44`, color: PINK, fontSize: "11px", letterSpacing: "0.2em", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" }}>
        <Plus size={13} /> New Post
      </button>

      {loading ? <p style={{ color: MUTED }}>Loading…</p> : (
        <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
          {posts.map(p => (
            <div key={p.id} style={{ background: PANEL, border: `1px solid ${BORDER}`, padding: "16px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <p style={{ fontSize: "14px", color: TEXT, marginBottom: "4px" }}>{p.title}</p>
                <p style={{ fontSize: "11px", color: MUTED }}>{fmtDate(p.created_at)} · <span style={{ color: p.status === "published" ? "#4ade80" : "#facc15", textTransform: "capitalize" }}>{p.status}</span></p>
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <button onClick={() => openEdit(p)} style={{ background: "none", border: `1px solid ${BORDER}`, color: MUTED, padding: "6px 10px", cursor: "pointer" }}><Pencil size={13} /></button>
                <button onClick={() => del(p.id)} style={{ background: "none", border: `1px solid rgba(248,113,113,0.3)`, color: "#f87171", padding: "6px 10px", cursor: "pointer" }}><Trash2 size={13} /></button>
              </div>
            </div>
          ))}
          {posts.length === 0 && <p style={{ color: MUTED, padding: "40px 0" }}>No blog posts yet.</p>}
        </div>
      )}

      {modal && (
        <Modal title={modal === "new" ? "New Blog Post" : "Edit Post"} onClose={() => setModal(null)}>
          {F("title", "Title")}
          {F("slug", "Slug (URL)")}
          {F("excerpt", "Excerpt")}
          {F("content", "Content (Markdown)", "text", true)}
          {F("author", "Author")}
          {F("tags", "Tags (comma separated)")}
          {F("imageUrl", "Image URL")}
          <div style={{ marginBottom: "14px" }}>
            <label style={{ fontSize: "9px", letterSpacing: "0.3em", textTransform: "uppercase", color: MUTED, display: "block", marginBottom: "6px" }}>Status</label>
            <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
              style={{ ...inp(), background: "#0a061a" }}>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>
          <button onClick={save} disabled={saving} style={{ width: "100%", padding: "12px", background: `linear-gradient(135deg, ${PINK}, ${VIOLET})`, border: "none", color: "#fff", fontSize: "11px", letterSpacing: "0.2em", cursor: saving ? "not-allowed" : "pointer", opacity: saving ? 0.6 : 1 }}>
            {saving ? "Saving…" : modal === "new" ? "Create Post" : "Save Changes"}
          </button>
        </Modal>
      )}
    </div>
  );
}

/* ─────────────────────────────────── EVENTS ─── */
function EventsSection() {
  const [evts, setEvts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<null | "new" | any>(null);
  const [form, setForm] = useState({ name: "", date: "", time: "", location: "", description: "", capacity: "", ticketUrl: "", status: "draft", imageUrl: "" });
  const [saving, setSaving] = useState(false);

  const load = () => fetch("/api/admin/events").then(r => r.json()).then(d => { setEvts(d); setLoading(false); });
  useEffect(() => { load(); }, []);

  const openNew = () => {
    setForm({ name: "", date: "", time: "", location: "", description: "", capacity: "", ticketUrl: "", status: "draft", imageUrl: "" });
    setModal("new");
  };
  const openEdit = (e: any) => {
    setForm({ name: e.name, date: e.date, time: e.time || "", location: e.location || "", description: e.description || "", capacity: e.capacity ? String(e.capacity) : "", ticketUrl: e.ticket_url || "", status: e.status, imageUrl: e.image_url || "" });
    setModal(e);
  };

  const save = async () => {
    setSaving(true);
    const isNew = modal === "new";
    const url = isNew ? "/api/admin/events" : `/api/admin/events/${modal.id}`;
    const method = isNew ? "POST" : "PATCH";
    await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    await load();
    setModal(null);
    setSaving(false);
  };

  const del = async (id: string) => {
    if (!confirm("Delete this event?")) return;
    await fetch(`/api/admin/events/${id}`, { method: "DELETE" });
    setEvts(prev => prev.filter(e => e.id !== id));
  };

  const F = (key: string, label: string, type = "text", multi = false) => (
    <div style={{ marginBottom: "14px" }}>
      <label style={{ fontSize: "9px", letterSpacing: "0.3em", textTransform: "uppercase", color: MUTED, display: "block", marginBottom: "6px" }}>{label}</label>
      {multi
        ? <textarea value={(form as any)[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
            rows={4} style={{ ...inp(), resize: "vertical" }} />
        : <input type={type} value={(form as any)[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} style={inp()} />
      }
    </div>
  );

  return (
    <div>
      <button onClick={openNew} style={{ marginBottom: "20px", padding: "10px 20px", background: `${PINK}22`, border: `1px solid ${PINK}44`, color: PINK, fontSize: "11px", letterSpacing: "0.2em", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" }}>
        <Plus size={13} /> New Event
      </button>

      {loading ? <p style={{ color: MUTED }}>Loading…</p> : (
        <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
          {evts.map(e => (
            <div key={e.id} style={{ background: PANEL, border: `1px solid ${BORDER}`, padding: "16px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <p style={{ fontSize: "14px", color: TEXT, marginBottom: "4px" }}>{e.name}</p>
                <p style={{ fontSize: "11px", color: MUTED }}>{e.date}{e.time ? ` · ${e.time}` : ""}{e.location ? ` · ${e.location}` : ""} · <span style={{ color: e.status === "published" ? "#4ade80" : "#facc15", textTransform: "capitalize" }}>{e.status}</span></p>
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <button onClick={() => openEdit(e)} style={{ background: "none", border: `1px solid ${BORDER}`, color: MUTED, padding: "6px 10px", cursor: "pointer" }}><Pencil size={13} /></button>
                <button onClick={() => del(e.id)} style={{ background: "none", border: `1px solid rgba(248,113,113,0.3)`, color: "#f87171", padding: "6px 10px", cursor: "pointer" }}><Trash2 size={13} /></button>
              </div>
            </div>
          ))}
          {evts.length === 0 && <p style={{ color: MUTED, padding: "40px 0" }}>No events yet.</p>}
        </div>
      )}

      {modal && (
        <Modal title={modal === "new" ? "New Event" : "Edit Event"} onClose={() => setModal(null)}>
          {F("name", "Event Name")}
          {F("date", "Date (e.g. Thursday, May 21, 2026)")}
          {F("time", "Time (e.g. 6:30 PM)")}
          {F("location", "Location")}
          {F("description", "Description", "text", true)}
          {F("capacity", "Capacity (seats)", "number")}
          {F("ticketUrl", "Ticket URL")}
          {F("imageUrl", "Image URL")}
          <div style={{ marginBottom: "14px" }}>
            <label style={{ fontSize: "9px", letterSpacing: "0.3em", textTransform: "uppercase", color: MUTED, display: "block", marginBottom: "6px" }}>Status</label>
            <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
              style={{ ...inp(), background: "#0a061a" }}>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>
          <button onClick={save} disabled={saving} style={{ width: "100%", padding: "12px", background: `linear-gradient(135deg, ${PINK}, ${VIOLET})`, border: "none", color: "#fff", fontSize: "11px", letterSpacing: "0.2em", cursor: saving ? "not-allowed" : "pointer", opacity: saving ? 0.6 : 1 }}>
            {saving ? "Saving…" : modal === "new" ? "Create Event" : "Save Changes"}
          </button>
        </Modal>
      )}
    </div>
  );
}

/* ────────────────────────────── ANALYTICS ─── */
function AnalyticsSection() {
  const [data, setData] = useState<any>(null);
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/admin/analytics?days=${days}`)
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); });
  }, [days]);

  if (loading) return <p style={{ color: MUTED, padding: "40px" }}>Loading analytics…</p>;
  if (!data) return null;

  const PAGE_LABELS: Record<string, string> = {
    "/": "Home", "/vision": "Vision", "/services": "Services",
    "/events": "Events", "/projects": "Projects", "/blog": "Blog",
    "/portfolio": "Portfolio", "/testimonials": "Testimonials",
    "/tickets": "Tickets", "/contact": "Contact", "/ebooks": "Ebooks",
    "/book-a-call": "Book a Call",
  };

  const pageViewData = (data.pageViews as any[]).map((r: any) => ({
    name: PAGE_LABELS[r.page] || r.page || "Unknown",
    views: r.views,
  }));

  const timelineData = (data.viewsOverTime as any[]).map((r: any) => ({
    date: new Date(r.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    views: r.views,
  }));

  const clickData = (data.ticketClicks as any[]).map((r: any) => ({
    name: r.tier,
    clicks: r.clicks,
  }));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Period selector */}
      <div style={{ display: "flex", gap: "8px" }}>
        {[7, 30, 90].map(d => (
          <button key={d} onClick={() => setDays(d)} style={{
            padding: "6px 16px", border: `1px solid ${days === d ? PINK : BORDER}`,
            background: days === d ? `${PINK}18` : "transparent",
            color: days === d ? PINK : MUTED, fontSize: "10px",
            letterSpacing: "0.2em", cursor: "pointer",
          }}>Last {d} days</button>
        ))}
      </div>

      {/* KPI row */}
      <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
        <StatCard icon={Eye} label="Total Page Views" value={String(data.totalPageViews)} sub={`last ${days} days`} color={PINK} />
        <StatCard icon={Ticket} label="Ticket Page Views" value={String(data.ticketPageViews)} sub="visits to /tickets" color={VIOLET} />
        <StatCard icon={MousePointerClick} label="Tier Clicks" value={String((data.ticketClicks as any[]).reduce((s: number, r: any) => s + r.clicks, 0))} sub="tier selections" color={SOFT} />
        <StatCard icon={ShoppingCart} label="Checkout Starts" value={String(data.checkoutStarts)} sub="initiated" color="#facc15" />
        <StatCard icon={Percent} label="Conversion Rate" value={`${data.conversionRate}%`} sub="ticket views → paid" color="#4ade80" />
      </div>

      {/* Views over time */}
      <div style={{ background: PANEL, border: `1px solid ${BORDER}`, padding: "24px" }}>
        <p style={{ fontSize: "9px", letterSpacing: "0.3em", textTransform: "uppercase", color: MUTED, marginBottom: "20px" }}>Page Views — Last 14 Days</p>
        {timelineData.length > 0 ? (
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={timelineData}>
              <CartesianGrid strokeDasharray="3 3" stroke={BORDER} />
              <XAxis dataKey="date" tick={{ fill: MUTED, fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: MUTED, fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "#1a0f35", border: `1px solid ${BORDER}`, color: TEXT, fontSize: 12 }} />
              <Line type="monotone" dataKey="views" stroke={PINK} strokeWidth={2} dot={{ fill: PINK, r: 3 }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <p style={{ color: MUTED, fontSize: "12px", textAlign: "center", padding: "40px 0" }}>No data yet — views will appear as visitors browse the site.</p>
        )}
      </div>

      {/* Bottom row: page views + ticket clicks */}
      <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
        {/* By page */}
        <div style={{ flex: "1 1 300px", background: PANEL, border: `1px solid ${BORDER}`, padding: "24px" }}>
          <p style={{ fontSize: "9px", letterSpacing: "0.3em", textTransform: "uppercase", color: MUTED, marginBottom: "20px" }}>Views by Page</p>
          {pageViewData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={pageViewData} layout="vertical" barSize={14}>
                <XAxis type="number" tick={{ fill: MUTED, fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fill: MUTED, fontSize: 10 }} axisLine={false} tickLine={false} width={80} />
                <Tooltip contentStyle={{ background: "#1a0f35", border: `1px solid ${BORDER}`, color: TEXT, fontSize: 12 }} />
                <Bar dataKey="views" fill={PINK} radius={[0, 2, 2, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p style={{ color: MUTED, fontSize: "12px", padding: "20px 0" }}>No page views yet.</p>
          )}
        </div>

        {/* Ticket clicks by tier */}
        <div style={{ flex: "0 1 260px", background: PANEL, border: `1px solid ${BORDER}`, padding: "24px" }}>
          <p style={{ fontSize: "9px", letterSpacing: "0.3em", textTransform: "uppercase", color: MUTED, marginBottom: "20px" }}>Ticket Clicks by Tier</p>
          {clickData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={clickData} barSize={32}>
                <XAxis dataKey="name" tick={{ fill: MUTED, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: MUTED, fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: "#1a0f35", border: `1px solid ${BORDER}`, color: TEXT, fontSize: 12 }} />
                <Bar dataKey="clicks" radius={[2, 2, 0, 0]}>
                  {clickData.map((entry, i) => <Cell key={i} fill={TIER_COLORS[entry.name] || PINK} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p style={{ color: MUTED, fontSize: "12px", padding: "20px 0" }}>No ticket clicks tracked yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────── WAITLIST ─── */
function WaitlistSection() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    fetch("/api/admin/waitlist")
      .then(r => r.json())
      .then(d => { setRows(Array.isArray(d) ? d : []); setLoading(false); });
  };

  useEffect(() => { load(); }, []);

  const remove = async (id: string) => {
    if (!confirm("Remove this email from the waitlist?")) return;
    const res = await fetch(`/api/admin/waitlist/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      alert(data.error || "Failed to delete entry.");
      return;
    }
    load();
  };

  const exportCsv = () => {
    const csv = ["Email,Signed Up"].concat(rows.map(r => `${r.email},${r.created_at}`)).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "waitlist.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <p style={{ color: MUTED, padding: "40px" }}>Loading…</p>;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <div style={{ background: PANEL, border: `1px solid ${BORDER}`, padding: "16px 24px", display: "flex", alignItems: "center", gap: 12 }}>
            <Mail size={16} style={{ color: PINK }} />
            <div>
              <p style={{ fontSize: "9px", letterSpacing: "0.3em", textTransform: "uppercase", color: MUTED, marginBottom: 2 }}>Total Signups</p>
              <p style={{ fontFamily: "Cormorant Garamond, serif", fontSize: "28px", fontWeight: 300, color: TEXT, lineHeight: 1 }}>{rows.length}</p>
            </div>
          </div>
        </div>
        <button onClick={exportCsv} style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 18px", background: `${PINK}15`, border: `1px solid ${PINK}40`, color: PINK, fontSize: "11px", letterSpacing: "0.15em", textTransform: "uppercase", cursor: "pointer" }}>
          <Download size={13} /> Export CSV
        </button>
      </div>

      {rows.length === 0 ? (
        <div style={{ background: PANEL, border: `1px solid ${BORDER}`, padding: "48px", textAlign: "center" }}>
          <Mail size={32} style={{ color: MUTED, marginBottom: 12 }} />
          <p style={{ color: MUTED, fontSize: "13px" }}>No waitlist signups yet.</p>
          <p style={{ color: MUTED, fontSize: "11px", marginTop: 6 }}>Emails appear here when visitors sign up at /tickets or /launch.</p>
        </div>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "500px" }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${BORDER}` }}>
                {["Email", "Signed Up", ""].map(h => (
                  <th key={h} style={{ padding: "10px 14px", textAlign: "left", fontSize: "9px", letterSpacing: "0.25em", textTransform: "uppercase", color: MUTED, fontWeight: 400 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r: any) => (
                <tr key={r.id} style={{ borderBottom: `1px solid ${BORDER}` }}>
                  <td style={{ padding: "12px 14px", fontSize: "13px", color: TEXT }}>{r.email}</td>
                  <td style={{ padding: "12px 14px", fontSize: "12px", color: MUTED }}>{fmtDate(r.created_at)}</td>
                  <td style={{ padding: "12px 14px", textAlign: "right" }}>
                    <button onClick={() => remove(r.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(248,113,113,0.6)", padding: 4 }} title="Remove">
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────── MESSAGES ─── */
function MessagesSection() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<any>(null);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [replyError, setReplyError] = useState("");

  const load = () => {
    setLoading(true);
    fetch("/api/admin/messages")
      .then(r => r.json())
      .then(d => { setRows(Array.isArray(d) ? d : []); setLoading(false); });
  };

  useEffect(() => { load(); }, []);

  const open = async (msg: any) => {
    setSelected(msg);
    setReplyText("");
    setReplyError("");
    if (!msg.read) {
      await fetch(`/api/admin/messages/${msg.id}/read`, { method: "PATCH" });
      setRows(prev => prev.map(r => r.id === msg.id ? { ...r, read: true } : r));
    }
  };

  const sendReply = async () => {
    if (!replyText.trim() || !selected) return;
    setSending(true); setReplyError("");
    try {
      const res = await fetch(`/api/admin/messages/${selected.id}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ replyText }),
      });
      const data = await res.json();
      if (!res.ok) { setReplyError(data.error || "Failed to send"); setSending(false); return; }
      setRows(prev => prev.map(r => r.id === selected.id ? { ...r, replied: true, reply_text: replyText, read: true } : r));
      setSelected((s: any) => ({ ...s, replied: true, reply_text: replyText }));
      setReplyText("");
    } catch {
      setReplyError("Network error");
    }
    setSending(false);
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this message?")) return;
    await fetch(`/api/admin/messages/${id}`, { method: "DELETE" });
    if (selected?.id === id) setSelected(null);
    load();
  };

  const unread = rows.filter(r => !r.read).length;

  if (loading) return <p style={{ color: MUTED, padding: "40px" }}>Loading…</p>;

  return (
    <div style={{ display: "flex", gap: "20px", height: "calc(100vh - 180px)", minHeight: 500 }}>
      {/* Left: message list */}
      <div style={{ width: 320, flexShrink: 0, display: "flex", flexDirection: "column", gap: 0, overflowY: "auto", border: `1px solid ${BORDER}` }}>
        <div style={{ padding: "14px 16px", borderBottom: `1px solid ${BORDER}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <p style={{ fontSize: "11px", letterSpacing: "0.25em", textTransform: "uppercase", color: MUTED }}>Inbox</p>
          {unread > 0 && <span style={{ background: PINK, color: "#fff", fontSize: "10px", borderRadius: "10px", padding: "2px 8px" }}>{unread} new</span>}
        </div>
        {rows.length === 0 ? (
          <div style={{ padding: "48px 24px", textAlign: "center" }}>
            <MessageSquare size={28} style={{ color: MUTED, marginBottom: 12 }} />
            <p style={{ color: MUTED, fontSize: "13px" }}>No messages yet.</p>
          </div>
        ) : rows.map((msg: any) => (
          <div key={msg.id} onClick={() => open(msg)} style={{
            padding: "14px 16px", borderBottom: `1px solid ${BORDER}`, cursor: "pointer",
            background: selected?.id === msg.id ? `${PINK}10` : !msg.read ? "rgba(255,255,255,0.03)" : "none",
            borderLeft: selected?.id === msg.id ? `2px solid ${PINK}` : "2px solid transparent",
            transition: "all .15s",
          }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
              <p style={{ fontSize: "13px", color: !msg.read ? TEXT : MUTED, fontWeight: !msg.read ? 600 : 400, margin: 0 }}>{msg.name}</p>
              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                {msg.replied && <span style={{ fontSize: "9px", color: "#4ade80", letterSpacing: "0.15em" }}>REPLIED</span>}
                {!msg.read && <Circle size={7} style={{ color: PINK, fill: PINK }} />}
              </div>
            </div>
            <p style={{ fontSize: "11px", color: MUTED, margin: 0, marginBottom: 2 }}>{msg.email}</p>
            <p style={{ fontSize: "11px", color: MUTED, margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{msg.message?.substring(0, 55)}…</p>
            <p style={{ fontSize: "10px", color: "rgba(255,255,255,0.25)", margin: "4px 0 0" }}>{fmtDate(msg.created_at)}</p>
          </div>
        ))}
      </div>

      {/* Right: message detail + reply */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", border: `1px solid ${BORDER}`, overflow: "hidden" }}>
        {!selected ? (
          <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
            <MessageSquare size={36} style={{ color: MUTED }} />
            <p style={{ color: MUTED, fontSize: "13px" }}>Select a message to read and reply</p>
          </div>
        ) : (
          <>
            {/* Header */}
            <div style={{ padding: "20px 24px", borderBottom: `1px solid ${BORDER}`, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <p style={{ fontFamily: "Cormorant Garamond, serif", fontSize: "20px", fontWeight: 300, color: TEXT, margin: 0 }}>{selected.name}</p>
                <p style={{ fontSize: "12px", color: MUTED, margin: "2px 0 0" }}>{selected.email}{selected.organization ? ` · ${selected.organization}` : ""}</p>
                {selected.reason && <p style={{ fontSize: "11px", color: PINK, margin: "4px 0 0", letterSpacing: "0.1em" }}>{selected.reason}</p>}
              </div>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <p style={{ fontSize: "11px", color: MUTED }}>{fmtDate(selected.created_at)}</p>
                <button onClick={() => remove(selected.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(248,113,113,0.6)", padding: 4 }} title="Delete">
                  <Trash2 size={13} />
                </button>
              </div>
            </div>

            {/* Message body */}
            <div style={{ flex: 1, overflowY: "auto", padding: "24px" }}>
              <p style={{ fontSize: "14px", color: TEXT, lineHeight: 1.8, whiteSpace: "pre-wrap", margin: 0 }}>{selected.message}</p>
              {selected.reply_text && (
                <div style={{ marginTop: 24, background: `${PINK}08`, border: `1px solid ${PINK}25`, padding: "16px 20px" }}>
                  <p style={{ fontSize: "9px", letterSpacing: "0.3em", textTransform: "uppercase", color: PINK, marginBottom: 10 }}>Your reply</p>
                  <p style={{ fontSize: "13px", color: TEXT, lineHeight: 1.7, whiteSpace: "pre-wrap", margin: 0 }}>{selected.reply_text}</p>
                </div>
              )}
            </div>

            {/* Reply box */}
            {!selected.replied && (
              <div style={{ padding: "16px 24px", borderTop: `1px solid ${BORDER}` }}>
                <textarea
                  value={replyText}
                  onChange={e => setReplyText(e.target.value)}
                  placeholder={`Reply to ${selected.name}…`}
                  rows={4}
                  style={{ ...inp(), resize: "vertical", marginBottom: 10 }}
                />
                {replyError && <p style={{ color: "#f87171", fontSize: "12px", marginBottom: 8 }}>{replyError}</p>}
                <div style={{ display: "flex", justifyContent: "flex-end" }}>
                  <button onClick={sendReply} disabled={sending || !replyText.trim()} style={{
                    display: "flex", alignItems: "center", gap: 8, padding: "10px 22px",
                    background: sending || !replyText.trim() ? "rgba(255,78,205,0.2)" : PINK,
                    border: "none", color: "#fff", fontSize: "11px", letterSpacing: "0.15em",
                    textTransform: "uppercase", cursor: sending || !replyText.trim() ? "not-allowed" : "pointer",
                  }}>
                    <Reply size={12} /> {sending ? "Sending…" : "Send Reply"}
                  </button>
                </div>
              </div>
            )}
            {selected.replied && (
              <div style={{ padding: "14px 24px", borderTop: `1px solid ${BORDER}`, display: "flex", alignItems: "center", gap: 8 }}>
                <Check size={14} style={{ color: "#4ade80" }} />
                <p style={{ fontSize: "12px", color: "#4ade80", margin: 0 }}>Reply sent to {selected.email}</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

const NAV = [
  { id: "dashboard", label: "Dashboard",  icon: LayoutDashboard },
  { id: "messages",  label: "Messages",   icon: MessageSquare },
  { id: "analytics", label: "Analytics",  icon: BarChart2 },
  { id: "tickets",   label: "Tickets",    icon: Ticket },
  { id: "users",     label: "Users",      icon: Users },
  { id: "blog",      label: "Blog",       icon: FileText },
  { id: "events",    label: "Events",     icon: Calendar },
  { id: "waitlist",  label: "Waitlist",   icon: Mail },
];

export default function Admin() {
  const [, navigate] = useLocation();
  const [section, setSection] = useState("dashboard");
  const [username, setUsername] = useState<string | null>(null);
  const [stats, setStats] = useState<any>(null);
  const [authChecked, setAuthChecked] = useState(false);

  /* Check auth on mount */
  useEffect(() => {
    fetch("/api/admin/me", { credentials: "include" })
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(d => { setUsername(d.username); setAuthChecked(true); })
      .catch(() => navigate("/admin/login"));
  }, []);

  /* Load stats when on dashboard */
  useEffect(() => {
    if (section === "dashboard" && authChecked) {
      fetch("/api/admin/stats").then(r => r.json()).then(setStats);
    }
  }, [section, authChecked]);

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    navigate("/admin/login");
  };

  if (!authChecked) {
    return <div style={{ minHeight: "100vh", background: BG, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <p style={{ color: MUTED, fontSize: "12px", letterSpacing: "0.2em" }}>LOADING…</p>
    </div>;
  }

  return (
    <div style={{ minHeight: "100vh", background: BG, display: "flex" }}>
      {/* Sidebar */}
      <aside style={{ width: "220px", flexShrink: 0, background: "rgba(255,255,255,0.02)", borderRight: `1px solid ${BORDER}`, display: "flex", flexDirection: "column", position: "sticky", top: 0, height: "100vh", overflowY: "auto" }}>
        <div style={{ padding: "28px 20px 20px" }}>
          <p style={{ fontSize: "7px", letterSpacing: "0.5em", textTransform: "uppercase", color: PINK, marginBottom: "4px" }}>V Powered Brands</p>
          <p style={{ fontSize: "11px", color: MUTED }}>Admin Panel</p>
        </div>

        <nav style={{ flex: 1, padding: "8px 0" }}>
          {NAV.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setSection(id)} style={{
              width: "100%", display: "flex", alignItems: "center", gap: "10px",
              padding: "11px 20px", background: section === id ? `${PINK}12` : "none",
              borderLeft: section === id ? `2px solid ${PINK}` : "2px solid transparent",
              border: "none", borderRight: "none",
              color: section === id ? PINK : MUTED,
              fontSize: "12px", cursor: "pointer", textAlign: "left", transition: "all .15s",
            }}>
              <Icon size={14} />
              {label}
            </button>
          ))}

          {/* ── Scan Tickets — opens the existing /validate page in a new tab ── */}
          <div style={{ margin: "8px 12px 0", borderTop: `1px solid ${BORDER}`, paddingTop: 8 }}>
            <button
              data-testid="btn-admin-scan-link"
              onClick={() => window.open("/validate", "_blank")}
              style={{
                width: "100%", display: "flex", alignItems: "center", gap: "10px",
                padding: "11px 8px", background: `${PINK}08`,
                border: `1px solid ${PINK}25`,
                color: PINK, fontSize: "12px", cursor: "pointer", textAlign: "left",
                transition: "all .15s",
              }}>
              <ScanLine size={14} />
              Scan Tickets ↗
            </button>
          </div>
        </nav>

        <div style={{ padding: "16px 20px", borderTop: `1px solid ${BORDER}` }}>
          <p style={{ fontSize: "11px", color: MUTED, marginBottom: "10px" }}>@{username}</p>
          <button onClick={logout} style={{ display: "flex", alignItems: "center", gap: "6px", background: "none", border: `1px solid ${BORDER}`, color: MUTED, padding: "7px 12px", fontSize: "10px", letterSpacing: "0.15em", cursor: "pointer", width: "100%" }}>
            <LogOut size={11} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, overflowX: "hidden", padding: "36px 40px", minWidth: 0 }}>
        <div style={{ maxWidth: "1100px" }}>
          {/* Page header */}
          <div style={{ marginBottom: "28px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <p style={{ fontSize: "9px", letterSpacing: "0.4em", textTransform: "uppercase", color: MUTED, marginBottom: "4px" }}>
                {NAV.find(n => n.id === section)?.label}
              </p>
              <h1 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: "28px", fontWeight: 300, color: TEXT }}>
                {section === "dashboard" ? "Overview" : section === "analytics" ? "Traffic & Conversions" : section === "tickets" ? "All Tickets" : section === "users" ? "Attendees" : section === "blog" ? "The Chapters" : section === "waitlist" ? "Waitlist Signups" : section === "messages" ? "Contact Inbox" : "Events"}
              </h1>
            </div>
            {section === "dashboard" && stats && (
              <div style={{ textAlign: "right" }}>
                <p style={{ fontSize: "11px", color: MUTED }}>Total Revenue</p>
                <p style={{ fontFamily: "Cormorant Garamond, serif", fontSize: "24px", color: "#4ade80", fontWeight: 300 }}>{fmt$(stats.totalRevenue)}</p>
              </div>
            )}
          </div>

          {/* Section content */}
          {section === "dashboard" && <Dashboard stats={stats} />}
          {section === "messages"  && <MessagesSection />}
          {section === "analytics" && <AnalyticsSection />}
          {section === "tickets"   && <TicketsSection />}
          {section === "users"     && <UsersSection />}
          {section === "blog"      && <BlogSection />}
          {section === "events"    && <EventsSection />}
          {section === "waitlist"  && <WaitlistSection />}
        </div>
      </main>
    </div>
  );
}
