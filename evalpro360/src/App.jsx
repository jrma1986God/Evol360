import { useState } from "react";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  LineChart, Line, Legend, ResponsiveContainer, Cell
} from "recharts";

// ─── MOCK DATA ───────────────────────────────────────────────────────────────
const EMPLOYEES = [
  { id: 1, name: "Ana García",    role: "employee", dept: "Marketing",  position: "Coordinadora",      avatar: "AG", score: 87 },
  { id: 2, name: "Carlos Ruiz",   role: "employee", dept: "Tecnología", position: "Desarrollador Sr.", avatar: "CR", score: 92 },
  { id: 3, name: "María López",   role: "employee", dept: "Ventas",     position: "Ejecutiva",         avatar: "ML", score: 74 },
  { id: 4, name: "Javier Torres", role: "employee", dept: "Finanzas",   position: "Analista",          avatar: "JT", score: 81 },
  { id: 5, name: "Sofía Méndez",  role: "employee", dept: "RRHH",       position: "Especialista",      avatar: "SM", score: 89 },
];
const ADMIN = { id: 0, name: "Admin Sistema", role: "admin", avatar: "AS" };

const EVALUATIONS = [
  { id: 1, type: "360°", evaluatee: "Ana García",    evaluator: "Carlos Ruiz",    status: "completada",  score: 87,   period: "Q4 2023" },
  { id: 2, type: "180°", evaluatee: "Carlos Ruiz",   evaluator: "Jefe Directo",   status: "pendiente",   score: null, period: "Q1 2024" },
  { id: 3, type: "90°",  evaluatee: "María López",   evaluator: "Autoevaluación", status: "en_progreso", score: null, period: "Q4 2023" },
  { id: 4, type: "360°", evaluatee: "Javier Torres", evaluator: "Equipo",         status: "completada",  score: 81,   period: "Q4 2023" },
];

const COMPETENCIES = [
  { name: "Liderazgo",         value: 85 },
  { name: "Trabajo en equipo", value: 92 },
  { name: "Productividad",     value: 78 },
  { name: "Comunicación",      value: 88 },
  { name: "Innovación",        value: 71 },
  { name: "Adaptabilidad",     value: 83 },
];

const HISTORICAL = [
  { period: "Q1 2023", score: 72 },
  { period: "Q2 2023", score: 76 },
  { period: "Q3 2023", score: 79 },
  { period: "Q4 2023", score: 87 },
  { period: "Q1 2024", score: 84 },
];

const OBJECTIVES = [
  { id: 1, title: "Aumentar ventas en 20%",                  type: "KPI", owner: "María López",  progress: 65,  status: "en_progreso",  due: "Mar 2024" },
  { id: 2, title: "Implementar CI/CD pipeline",              type: "OKR", owner: "Carlos Ruiz",  progress: 90,  status: "casi_completo", due: "Feb 2024" },
  { id: 3, title: "Reducir tiempo de respuesta al cliente",  type: "KPI", owner: "Ana García",   progress: 40,  status: "atrasado",      due: "Mar 2024" },
  { id: 4, title: "Certificación AWS equipo tech",           type: "OKR", owner: "Equipo Tech",  progress: 100, status: "completado",    due: "Ene 2024" },
];

// ─── DESIGN TOKENS ───────────────────────────────────────────────────────────
const C = {
  navy:   "#0D1B2A", navyL: "#162333",
  amber:  "#F59E0B", amberL: "#FCD34D",
  white:  "#FFFFFF",
  g50:    "#F8F9FA", g100: "#F1F5F9", g200: "#E2E8F0",
  g400:   "#94A3B8", g600: "#475569", g800: "#1E293B",
  green:  "#10B981", red: "#EF4444", blue: "#3B82F6", orange: "#F97316",
};

// ─── GLOBAL STYLES ────────────────────────────────────────────────────────────
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Outfit', sans-serif; }
  body { background: #F8F9FA; }
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: #CBD5E1; border-radius: 99px; }
  .eval-card:hover { border-color: #F59E0B !important; transform: translateY(-2px) !important; }
  @keyframes fadeIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:none; } }
  .fade-in { animation: fadeIn .3s ease forwards; }
`;

// ─── SHARED COMPONENTS ───────────────────────────────────────────────────────
const Avatar = ({ initials, size = 36, color = C.amber }) => (
  <div style={{
    width: size, height: size, borderRadius: "50%",
    background: color + "22", border: `2px solid ${color}44`,
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: size * 0.36, fontWeight: 700, color, flexShrink: 0,
  }}>{initials}</div>
);

const Badge = ({ status }) => {
  const map = {
    completada:    { t: "Completada",    bg: "#D1FAE5", c: "#065F46" },
    pendiente:     { t: "Pendiente",     bg: "#FEF3C7", c: "#92400E" },
    en_progreso:   { t: "En progreso",   bg: "#DBEAFE", c: "#1E40AF" },
    completado:    { t: "Completado",    bg: "#D1FAE5", c: "#065F46" },
    casi_completo: { t: "Casi completo", bg: "#E0E7FF", c: "#3730A3" },
    atrasado:      { t: "Atrasado",      bg: "#FEE2E2", c: "#991B1B" },
  }[status] ?? { t: status, bg: C.g100, c: C.g600 };
  return (
    <span style={{
      padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600,
      background: map.bg, color: map.c, whiteSpace: "nowrap",
    }}>{map.t}</span>
  );
};

const KpiCard = ({ label, value, icon, color, delta }) => (
  <div className="fade-in" style={{
    background: C.white, borderRadius: 14, padding: "20px 22px",
    border: `1px solid ${C.g200}`, flex: 1, minWidth: 170,
    boxShadow: "0 1px 3px rgba(0,0,0,.04)",
  }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
      <div>
        <p style={{ fontSize: 11, color: C.g400, fontWeight: 700, letterSpacing: 0.8 }}>{label.toUpperCase()}</p>
        <p style={{ margin: "8px 0 0", fontSize: 26, fontWeight: 800, color: C.g800 }}>{value}</p>
        {delta != null && (
          <p style={{ margin: "4px 0 0", fontSize: 12, color: delta >= 0 ? C.green : C.red }}>
            {delta >= 0 ? "▲" : "▼"} {Math.abs(delta)}% vs mes anterior
          </p>
        )}
      </div>
      <div style={{
        width: 44, height: 44, borderRadius: 12,
        background: color + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22,
      }}>{icon}</div>
    </div>
  </div>
);

const ProgressBar = ({ value, color = C.amber }) => (
  <div style={{ background: C.g100, borderRadius: 99, height: 7, overflow: "hidden", width: "100%" }}>
    <div style={{
      height: "100%", borderRadius: 99, transition: "width .6s cubic-bezier(.4,0,.2,1)",
      width: `${Math.min(value, 100)}%`,
      background: value >= 90 ? C.green : value >= 60 ? color : C.red,
    }} />
  </div>
);

// ─── LOGIN ────────────────────────────────────────────────────────────────────
const LoginView = ({ onLogin }) => {
  const [role, setRole] = useState(null);
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");

  return (
    <div style={{
      minHeight: "100vh", background: `linear-gradient(135deg, ${C.navy} 0%, #1a2f47 100%)`,
      display: "flex", alignItems: "center", justifyContent: "center", padding: 20,
    }}>
      <style>{`
        ${GLOBAL_CSS}
        .login-card { background: rgba(255,255,255,.06); backdrop-filter: blur(16px); border: 1px solid rgba(255,255,255,.11); border-radius: 22px; padding: 48px 42px; width: 100%; max-width: 440px; }
        .role-btn { border: 2px solid rgba(255,255,255,.14); background: transparent; border-radius: 13px; padding: 15px 18px; cursor: pointer; transition: all .2s; width: 100%; text-align: left; color: #fff; display: flex; align-items: center; gap: 14px; }
        .role-btn:hover, .role-btn.active { border-color: #F59E0B; background: rgba(245,158,11,.12); }
        .login-input { width: 100%; background: rgba(255,255,255,.07); border: 1px solid rgba(255,255,255,.14); border-radius: 11px; padding: 12px 16px; color: #fff; font-size: 15px; outline: none; transition: border-color .2s; }
        .login-input:focus { border-color: rgba(245,158,11,.6); }
        .login-input::placeholder { color: rgba(255,255,255,.3); }
        .login-btn { width: 100%; background: #F59E0B; color: #0D1B2A; border: none; border-radius: 13px; padding: 15px; font-size: 16px; font-weight: 800; cursor: pointer; margin-top: 20px; transition: all .2s; letter-spacing: .3px; }
        .login-btn:hover { background: #FCD34D; transform: translateY(-1px); box-shadow: 0 8px 24px rgba(245,158,11,.35); }
        .login-btn:disabled { opacity: .45; cursor: not-allowed; transform: none; box-shadow: none; }
      `}</style>

      <div className="login-card fade-in">
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{
            width: 66, height: 66, borderRadius: 18, background: C.amber,
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 16px", fontSize: 32, boxShadow: "0 8px 24px rgba(245,158,11,.4)",
          }}>⚡</div>
          <h1 style={{ color: "#fff", fontSize: 27, fontWeight: 800, letterSpacing: -.5 }}>EvalPro 360</h1>
          <p style={{ color: "rgba(255,255,255,.42)", fontSize: 14, marginTop: 5 }}>Sistema de Evaluación de Desempeño</p>
        </div>

        <p style={{ color: "rgba(255,255,255,.45)", fontSize: 11, fontWeight: 700, marginBottom: 10, letterSpacing: 1.2 }}>SELECCIONA TU ROL</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 9, marginBottom: 24 }}>
          {[
            { r: "admin",    icon: "🛡️", label: "Administrador",  sub: "Acceso completo al sistema" },
            { r: "employee", icon: "👤", label: "Empleado",        sub: "Ver mis evaluaciones y objetivos" },
          ].map(({ r, icon, label, sub }) => (
            <button key={r} className={`role-btn${role === r ? " active" : ""}`} onClick={() => setRole(r)}>
              <span style={{ fontSize: 24 }}>{icon}</span>
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 700, fontSize: 15 }}>{label}</p>
                <p style={{ fontSize: 12, opacity: .5, marginTop: 1 }}>{sub}</p>
              </div>
              {role === r && <span style={{ color: C.amber, fontSize: 20 }}>✓</span>}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <input className="login-input" type="email" placeholder="correo@empresa.com" value={email} onChange={e => setEmail(e.target.value)} />
          <input className="login-input" type="password" placeholder="••••••••" value={pass} onChange={e => setPass(e.target.value)} />
        </div>
        <button className="login-btn" disabled={!role} onClick={() => onLogin(role === "admin" ? ADMIN : EMPLOYEES[0])}>
          Iniciar sesión →
        </button>
        <p style={{ textAlign: "center", marginTop: 18, color: "rgba(255,255,255,.22)", fontSize: 12 }}>
          Demo · selecciona un rol y haz clic para entrar
        </p>
      </div>
    </div>
  );
};

// ─── SIDEBAR ─────────────────────────────────────────────────────────────────
const Sidebar = ({ user, active, setView, onLogout, mobileOpen, setMobileOpen }) => {
  const items = [
    { id: "dashboard",    icon: "📊", label: "Dashboard"      },
    { id: "evaluaciones", icon: "📋", label: "Evaluaciones"   },
    { id: "objetivos",    icon: "🎯", label: "Objetivos"      },
    { id: "reportes",     icon: "📈", label: "Reportes"       },
    ...(user?.role === "admin" ? [{ id: "admin", icon: "⚙️", label: "Administración" }] : []),
  ];

  const sidebarContent = (
    <div style={{
      width: 238, minHeight: "100vh", background: C.navy,
      display: "flex", flexDirection: "column",
      borderRight: "1px solid rgba(255,255,255,.06)",
    }}>
      <div style={{ padding: "22px 18px", borderBottom: "1px solid rgba(255,255,255,.07)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, background: C.amber, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>⚡</div>
          <div>
            <p style={{ color: "#fff", fontWeight: 800, fontSize: 15 }}>EvalPro 360</p>
            <p style={{ color: "rgba(255,255,255,.3)", fontSize: 10 }}>v2.0 · Multi-empresa</p>
          </div>
        </div>
        {setMobileOpen && (
          <button onClick={() => setMobileOpen(false)} style={{ background: "none", border: "none", color: "rgba(255,255,255,.4)", fontSize: 20, cursor: "pointer", display: "none" }} className="mobile-close">✕</button>
        )}
      </div>

      <nav style={{ flex: 1, padding: "14px 10px" }}>
        <p style={{ color: "rgba(255,255,255,.22)", fontSize: 10, fontWeight: 700, padding: "0 8px", marginBottom: 8, letterSpacing: 1.3 }}>MENÚ PRINCIPAL</p>
        {items.map(it => (
          <button key={it.id} onClick={() => { setView(it.id); setMobileOpen && setMobileOpen(false); }} style={{
            width: "100%", display: "flex", alignItems: "center", gap: 11,
            padding: "10px 12px", borderRadius: 11, border: "none", cursor: "pointer", marginBottom: 3,
            background: active === it.id ? "rgba(245,158,11,.18)" : "transparent",
            color:      active === it.id ? C.amber : "rgba(255,255,255,.52)",
            fontWeight: active === it.id ? 700 : 400, fontSize: 14,
            transition: "all .15s", textAlign: "left",
            borderLeft: active === it.id ? `3px solid ${C.amber}` : "3px solid transparent",
          }}>
            <span style={{ fontSize: 17 }}>{it.icon}</span>{it.label}
          </button>
        ))}
      </nav>

      <div style={{ padding: 14, borderTop: "1px solid rgba(255,255,255,.07)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 12 }}>
          <Avatar initials={user?.avatar} size={36} color={C.amber} />
          <div style={{ flex: 1, overflow: "hidden" }}>
            <p style={{ color: "#fff", fontSize: 13, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user?.name}</p>
            <p style={{ color: "rgba(255,255,255,.35)", fontSize: 11, textTransform: "capitalize" }}>{user?.role}</p>
          </div>
        </div>
        <button onClick={onLogout} style={{
          width: "100%", padding: "8px", borderRadius: 9,
          border: "1px solid rgba(255,255,255,.1)", background: "transparent",
          color: "rgba(255,255,255,.42)", fontSize: 13, cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
          transition: "all .15s",
        }}>🚪 Cerrar sesión</button>
      </div>
    </div>
  );

  return sidebarContent;
};

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
const DashboardView = ({ user }) => {
  const isAdmin = user?.role === "admin";
  const kpis = isAdmin
    ? [
        { label: "Empleados activos",       value: "47",     icon: "👥", color: C.blue,   delta: 5  },
        { label: "Evaluaciones pendientes",  value: "12",     icon: "📋", color: C.orange, delta: -8 },
        { label: "Promedio de desempeño",    value: "83%",    icon: "📊", color: C.green,  delta: 3  },
        { label: "Objetivos completados",    value: "68%",    icon: "🎯", color: C.amber,  delta: 12 },
      ]
    : [
        { label: "Mi puntuación actual",     value: "87/100", icon: "⭐", color: C.amber,  delta: 5    },
        { label: "Evaluaciones pendientes",  value: "2",      icon: "📋", color: C.orange, delta: null },
        { label: "Objetivos activos",        value: "3",      icon: "🎯", color: C.blue,   delta: null },
        { label: "Rango en equipo",          value: "#2",     icon: "🏅", color: C.green,  delta: null },
      ];

  return (
    <div style={{ padding: "28px 30px" }} className="fade-in">
      <div style={{ marginBottom: 26 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: C.g800 }}>
          👋 Hola, {user?.name?.split(" ")[0]}
        </h1>
        <p style={{ color: C.g400, fontSize: 14, marginTop: 4 }}>
          {new Date().toLocaleDateString("es-EC", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
        </p>
      </div>

      <div style={{ display: "flex", gap: 14, marginBottom: 22, flexWrap: "wrap" }}>
        {kpis.map((k, i) => <KpiCard key={i} {...k} />)}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, marginBottom: 22 }}>
        <div style={{ background: C.white, borderRadius: 14, padding: 22, border: `1px solid ${C.g200}` }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: C.g800, marginBottom: 14 }}>📡 Mapa de Competencias</h3>
          <ResponsiveContainer width="100%" height={210}>
            <RadarChart data={COMPETENCIES}>
              <PolarGrid stroke={C.g200} />
              <PolarAngleAxis dataKey="name" tick={{ fontSize: 11, fill: C.g600 }} />
              <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10, fill: C.g400 }} tickCount={4} />
              <Radar dataKey="value" stroke={C.amber} fill={C.amber} fillOpacity={0.22} strokeWidth={2.5} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div style={{ background: C.white, borderRadius: 14, padding: 22, border: `1px solid ${C.g200}` }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: C.g800, marginBottom: 14 }}>📈 Historial de Desempeño</h3>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={HISTORICAL} barSize={30}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.g100} vertical={false} />
              <XAxis dataKey="period" tick={{ fontSize: 10, fill: C.g400 }} axisLine={false} tickLine={false} />
              <YAxis domain={[60, 100]} tick={{ fontSize: 10, fill: C.g400 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 9, border: "none", boxShadow: "0 4px 16px rgba(0,0,0,.1)", fontSize: 12 }} formatter={v => [`${v}/100`, "Puntuación"]} />
              <Bar dataKey="score" radius={[5, 5, 0, 0]}>
                {HISTORICAL.map((_, i) => <Cell key={i} fill={i === HISTORICAL.length - 1 ? C.amber : C.g200} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ background: C.white, borderRadius: 14, border: `1px solid ${C.g200}` }}>
        <div style={{ padding: "18px 22px", borderBottom: `1px solid ${C.g100}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: C.g800 }}>📋 Evaluaciones recientes</h3>
          <span style={{ fontSize: 12, color: C.amber, fontWeight: 700, cursor: "pointer" }}>Ver todas →</span>
        </div>
        {EVALUATIONS.map(ev => (
          <div key={ev.id} style={{ padding: "14px 22px", display: "flex", alignItems: "center", gap: 14, borderBottom: `1px solid ${C.g100}` }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: C.g100, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>
              {ev.type === "360°" ? "🔄" : ev.type === "180°" ? "↩️" : "📝"}
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 14, fontWeight: 700, color: C.g800 }}>{ev.evaluatee}</p>
              <p style={{ fontSize: 12, color: C.g400, marginTop: 2 }}>Tipo {ev.type} · {ev.period}</p>
            </div>
            <Badge status={ev.status} />
            {ev.score && (
              <div style={{ textAlign: "right", minWidth: 46 }}>
                <p style={{ fontSize: 18, fontWeight: 800, color: ev.score >= 85 ? C.green : C.amber }}>{ev.score}</p>
                <p style={{ fontSize: 11, color: C.g400 }}>pts</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── EVALUATIONS ──────────────────────────────────────────────────────────────
const EvaluationsView = ({ setView }) => {
  const [tab, setTab] = useState("todas");
  const filtered = EVALUATIONS.filter(ev =>
    tab === "todas" || (tab === "pendientes" ? ev.status !== "completada" : ev.status === "completada")
  );

  return (
    <div style={{ padding: "28px 30px" }} className="fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: C.g800 }}>📋 Evaluaciones</h1>
          <p style={{ color: C.g400, fontSize: 14, marginTop: 4 }}>Gestiona todas las evaluaciones de desempeño</p>
        </div>
        <button onClick={() => setView("eval-form")} style={{
          background: C.amber, color: C.navy, border: "none", borderRadius: 11,
          padding: "11px 22px", fontSize: 14, fontWeight: 800, cursor: "pointer",
          boxShadow: "0 4px 14px rgba(245,158,11,.35)", transition: "all .2s",
        }}>➕ Nueva evaluación</button>
      </div>

      <div style={{ display: "flex", gap: 3, marginBottom: 22, background: C.g100, borderRadius: 11, padding: 4, width: "fit-content" }}>
        {[["todas", "Todas"], ["pendientes", "Pendientes"], ["completadas", "Completadas"]].map(([v, l]) => (
          <button key={v} onClick={() => setTab(v)} style={{
            padding: "8px 18px", borderRadius: 9, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 600,
            background: tab === v ? C.white : "transparent",
            color: tab === v ? C.g800 : C.g400,
            boxShadow: tab === v ? "0 1px 4px rgba(0,0,0,.09)" : "none", transition: "all .15s",
          }}>{l}</button>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 14 }}>
        {filtered.map(ev => (
          <div key={ev.id} className="eval-card" style={{
            background: C.white, borderRadius: 15, padding: 22,
            border: `1px solid ${C.g200}`, cursor: "pointer", transition: "all .2s",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
              <span style={{ background: C.navy, color: C.amber, fontSize: 11, fontWeight: 800, padding: "4px 11px", borderRadius: 20 }}>Evaluación {ev.type}</span>
              <Badge status={ev.status} />
            </div>
            <h3 style={{ fontSize: 16, fontWeight: 800, color: C.g800, marginBottom: 4 }}>{ev.evaluatee}</h3>
            <p style={{ fontSize: 13, color: C.g400, marginBottom: 14 }}>Evaluador: {ev.evaluator} · {ev.period}</p>
            {ev.score ? (
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ flex: 1 }}><ProgressBar value={ev.score} /></div>
                <span style={{ fontSize: 17, fontWeight: 800, color: C.amber }}>{ev.score}/100</span>
              </div>
            ) : (
              <button onClick={() => setView("eval-form")} style={{
                background: C.navy, color: C.white, border: "none", borderRadius: 9,
                padding: "10px 16px", fontSize: 13, fontWeight: 700, cursor: "pointer", width: "100%",
              }}>
                {ev.status === "en_progreso" ? "▶ Continuar evaluación" : "🚀 Iniciar evaluación"}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── EVAL FORM ────────────────────────────────────────────────────────────────
const EvalFormView = ({ setView }) => {
  const [step, setStep]     = useState(1);
  const [type, setType]     = useState("360");
  const [scores, setScores] = useState({});
  const [done, setDone]     = useState(false);

  const comps = [
    { key: "liderazgo",     label: "Liderazgo",         desc: "Capacidad de guiar y motivar al equipo" },
    { key: "equipo",        label: "Trabajo en Equipo", desc: "Colaboración y apoyo a compañeros" },
    { key: "productividad", label: "Productividad",     desc: "Eficiencia en la entrega de resultados" },
    { key: "comunicacion",  label: "Comunicación",      desc: "Claridad y efectividad comunicativa" },
    { key: "innovacion",    label: "Innovación",        desc: "Propuesta de nuevas ideas y soluciones" },
  ];

  const avg = Object.values(scores).length
    ? Math.round(Object.values(scores).reduce((a, b) => a + b, 0) / Object.values(scores).length * 20)
    : 0;

  if (done) return (
    <div style={{ padding: 32, display: "flex", alignItems: "center", justifyContent: "center", minHeight: "70vh" }} className="fade-in">
      <div style={{ textAlign: "center", background: C.white, borderRadius: 22, padding: 52, border: `1px solid ${C.g200}`, maxWidth: 480 }}>
        <div style={{ fontSize: 64, marginBottom: 16 }}>🎉</div>
        <h2 style={{ fontSize: 22, fontWeight: 800, color: C.g800, marginBottom: 6 }}>¡Evaluación completada!</h2>
        <p style={{ color: C.g400, marginBottom: 24 }}>Enviada exitosamente para revisión.</p>
        <div style={{ background: C.navy, borderRadius: 14, padding: 22, marginBottom: 26 }}>
          <p style={{ color: "rgba(255,255,255,.5)", fontSize: 13 }}>Puntuación promedio obtenida</p>
          <p style={{ fontSize: 48, fontWeight: 800, color: C.amber, marginTop: 4 }}>{avg}/100</p>
        </div>
        <button onClick={() => setView("evaluaciones")} style={{
          background: C.amber, color: C.navy, border: "none", borderRadius: 11,
          padding: "13px 30px", fontSize: 15, fontWeight: 800, cursor: "pointer",
        }}>Volver a evaluaciones</button>
      </div>
    </div>
  );

  const steps = ["Tipo", "Competencias", "Comentarios"];

  return (
    <div style={{ padding: "28px 30px" }} className="fade-in">
      <button onClick={() => setView("evaluaciones")} style={{ background: "none", border: "none", cursor: "pointer", color: C.g400, fontSize: 14, marginBottom: 18 }}>← Volver</button>
      <h1 style={{ fontSize: 22, fontWeight: 800, color: C.g800, marginBottom: 4 }}>Nueva Evaluación</h1>
      <p style={{ color: C.g400, fontSize: 14, marginBottom: 26 }}>Paso {step} de 3</p>

      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 28 }}>
        {steps.map((s, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{
              width: 30, height: 30, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
              background: step > i + 1 ? C.green : step === i + 1 ? C.amber : C.g200,
              color: step >= i + 1 ? "#fff" : C.g400, fontSize: 13, fontWeight: 800,
            }}>{step > i + 1 ? "✓" : i + 1}</div>
            <span style={{ fontSize: 13, color: step === i + 1 ? C.g800 : C.g400, fontWeight: step === i + 1 ? 700 : 400 }}>{s}</span>
            {i < 2 && <div style={{ width: 40, height: 2, background: step > i + 1 ? C.green : C.g200, borderRadius: 2 }} />}
          </div>
        ))}
      </div>

      <div style={{ background: C.white, borderRadius: 18, padding: 32, border: `1px solid ${C.g200}`, maxWidth: 700 }}>
        {step === 1 && (
          <>
            <h2 style={{ fontSize: 18, fontWeight: 800, color: C.g800, marginBottom: 6 }}>¿Qué tipo de evaluación?</h2>
            <p style={{ color: C.g400, fontSize: 14, marginBottom: 22 }}>Selecciona el modelo a aplicar</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 26 }}>
              {[
                { v: "90",  icon: "📝", label: "90°",  desc: "Autoevaluación" },
                { v: "180", icon: "↩️", label: "180°", desc: "Empleado + Jefe" },
                { v: "360", icon: "🔄", label: "360°", desc: "Evaluación completa" },
              ].map(t => (
                <button key={t.v} onClick={() => setType(t.v)} style={{
                  padding: "20px 14px", borderRadius: 13, cursor: "pointer", textAlign: "center", transition: "all .15s",
                  border: `2px solid ${type === t.v ? C.amber : C.g200}`,
                  background: type === t.v ? "#FEF3C7" : C.white,
                }}>
                  <div style={{ fontSize: 28, marginBottom: 8 }}>{t.icon}</div>
                  <p style={{ fontSize: 15, fontWeight: 800, color: C.g800, marginBottom: 3 }}>{t.label}</p>
                  <p style={{ fontSize: 12, color: C.g400 }}>{t.desc}</p>
                </button>
              ))}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 24 }}>
              {[
                { lbl: "Empleado a evaluar", el: <select style={{ width: "100%", padding: "10px 12px", borderRadius: 9, border: `1px solid ${C.g200}`, fontSize: 14 }}>{EMPLOYEES.map(e => <option key={e.id}>{e.name} — {e.dept}</option>)}</select> },
                { lbl: "Período", el: <select style={{ width: "100%", padding: "10px 12px", borderRadius: 9, border: `1px solid ${C.g200}`, fontSize: 14 }}>{["Q1 2024 (Ene–Mar)", "Q2 2024 (Abr–Jun)", "Semestral H1 2024", "Anual 2023"].map(p => <option key={p}>{p}</option>)}</select> },
              ].map(({ lbl, el }) => (
                <div key={lbl}>
                  <label style={{ fontSize: 12, fontWeight: 700, color: C.g600, display: "block", marginBottom: 5 }}>{lbl}</label>
                  {el}
                </div>
              ))}
            </div>
            <button onClick={() => setStep(2)} style={{ background: C.navy, color: C.white, border: "none", borderRadius: 11, padding: "12px 28px", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>Continuar →</button>
          </>
        )}

        {step === 2 && (
          <>
            <h2 style={{ fontSize: 18, fontWeight: 800, color: C.g800, marginBottom: 6 }}>Califica las competencias</h2>
            <p style={{ color: C.g400, fontSize: 14, marginBottom: 22 }}>Escala 1–5 (1 = Deficiente · 5 = Excelente)</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 24 }}>
              {comps.map(c => (
                <div key={c.key} style={{ padding: "16px 18px", background: C.g50, borderRadius: 13 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 11 }}>
                    <div>
                      <p style={{ fontSize: 14, fontWeight: 700, color: C.g800 }}>{c.label}</p>
                      <p style={{ fontSize: 12, color: C.g400 }}>{c.desc}</p>
                    </div>
                    {scores[c.key] && <span style={{ fontSize: 13, fontWeight: 800, color: C.amber }}>{scores[c.key]}/5</span>}
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    {[1, 2, 3, 4, 5].map(n => (
                      <button key={n} onClick={() => setScores(p => ({ ...p, [c.key]: n }))} style={{
                        flex: 1, padding: "9px 0", borderRadius: 9,
                        border: `2px solid ${scores[c.key] === n ? C.amber : C.g200}`,
                        background: scores[c.key] === n ? C.amber : C.white,
                        color: scores[c.key] === n ? C.white : C.g600,
                        fontWeight: 800, fontSize: 14, cursor: "pointer", transition: "all .15s",
                      }}>{n}</button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setStep(1)} style={{ background: C.g100, color: C.g600, border: "none", borderRadius: 11, padding: "12px 22px", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>← Atrás</button>
              <button onClick={() => setStep(3)} disabled={Object.keys(scores).length < 3} style={{ background: C.navy, color: C.white, border: "none", borderRadius: 11, padding: "12px 26px", fontSize: 14, fontWeight: 700, cursor: "pointer", opacity: Object.keys(scores).length < 3 ? .5 : 1 }}>Continuar →</button>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <h2 style={{ fontSize: 18, fontWeight: 800, color: C.g800, marginBottom: 6 }}>Comentarios cualitativos</h2>
            <p style={{ color: C.g400, fontSize: 14, marginBottom: 22 }}>Complementa la evaluación con observaciones</p>
            {[
              ["Fortalezas principales", "Describe las principales fortalezas del evaluado..."],
              ["Áreas de mejora",        "¿En qué áreas puede mejorar su desempeño?"],
              ["Recomendaciones",        "Cursos, mentorías, proyectos especiales sugeridos..."],
            ].map(([lbl, ph]) => (
              <div key={lbl} style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 12, fontWeight: 700, color: C.g600, display: "block", marginBottom: 5 }}>{lbl}</label>
                <textarea placeholder={ph} style={{
                  width: "100%", padding: "12px 14px", borderRadius: 10, border: `1px solid ${C.g200}`,
                  fontSize: 14, resize: "vertical", minHeight: 80, outline: "none", boxSizing: "border-box",
                  fontFamily: "inherit",
                }} />
              </div>
            ))}
            {avg > 0 && (
              <div style={{ background: "#FEF3C7", borderRadius: 11, padding: 14, marginBottom: 20, display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 26 }}>📊</span>
                <div>
                  <p style={{ fontSize: 12, color: "#92400E", fontWeight: 700 }}>Puntuación estimada</p>
                  <p style={{ fontSize: 22, fontWeight: 800, color: "#78350F" }}>{avg}/100 puntos</p>
                </div>
              </div>
            )}
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setStep(2)} style={{ background: C.g100, color: C.g600, border: "none", borderRadius: 11, padding: "12px 22px", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>← Atrás</button>
              <button onClick={() => setDone(true)} style={{ background: C.amber, color: C.navy, border: "none", borderRadius: 11, padding: "12px 26px", fontSize: 14, fontWeight: 800, cursor: "pointer", flex: 1 }}>✅ Enviar evaluación</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// ─── OBJECTIVES ───────────────────────────────────────────────────────────────
const ObjectivesView = () => {
  const [showNew, setShowNew] = useState(false);
  return (
    <div style={{ padding: "28px 30px" }} className="fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: C.g800 }}>🎯 Objetivos</h1>
          <p style={{ color: C.g400, fontSize: 14, marginTop: 4 }}>OKRs y KPIs del equipo</p>
        </div>
        <button onClick={() => setShowNew(v => !v)} style={{
          background: C.amber, color: C.navy, border: "none", borderRadius: 11,
          padding: "11px 22px", fontSize: 14, fontWeight: 800, cursor: "pointer",
          boxShadow: "0 4px 14px rgba(245,158,11,.35)",
        }}>➕ Nuevo objetivo</button>
      </div>

      {showNew && (
        <div style={{ background: C.white, borderRadius: 15, padding: 24, border: `2px solid ${C.amber}`, marginBottom: 18 }} className="fade-in">
          <h3 style={{ fontSize: 15, fontWeight: 800, color: C.g800, marginBottom: 16 }}>Crear nuevo objetivo</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 14 }}>
            {[
              { lbl: "Tipo",         el: <select style={{ width: "100%", padding: "9px 12px", borderRadius: 9, border: `1px solid ${C.g200}`, fontSize: 14 }}><option>OKR</option><option>KPI</option></select> },
              { lbl: "Responsable",  el: <select style={{ width: "100%", padding: "9px 12px", borderRadius: 9, border: `1px solid ${C.g200}`, fontSize: 14 }}>{EMPLOYEES.map(e => <option key={e.id}>{e.name}</option>)}</select> },
              { lbl: "Fecha límite", el: <input type="date" style={{ width: "100%", padding: "9px 12px", borderRadius: 9, border: `1px solid ${C.g200}`, fontSize: 14 }} /> },
            ].map(({ lbl, el }) => (
              <div key={lbl}>
                <label style={{ fontSize: 12, fontWeight: 700, color: C.g600, display: "block", marginBottom: 5 }}>{lbl}</label>
                {el}
              </div>
            ))}
          </div>
          <input type="text" placeholder="Descripción del objetivo..." style={{ width: "100%", padding: "10px 14px", borderRadius: 9, border: `1px solid ${C.g200}`, fontSize: 14, marginBottom: 12, boxSizing: "border-box" }} />
          <button style={{ background: C.navy, color: C.white, border: "none", borderRadius: 9, padding: "10px 22px", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>Guardar objetivo</button>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {OBJECTIVES.map(obj => (
          <div key={obj.id} style={{ background: C.white, borderRadius: 15, padding: 22, border: `1px solid ${C.g200}`, display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ width: 48, height: 48, borderRadius: 13, flexShrink: 0, background: obj.type === "OKR" ? "#EDE9FE" : "#DBEAFE", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>
              {obj.type === "OKR" ? "🔑" : "📊"}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <p style={{ fontSize: 15, fontWeight: 700, color: C.g800 }}>{obj.title}</p>
                <span style={{ background: obj.type === "OKR" ? "#EDE9FE" : "#DBEAFE", color: obj.type === "OKR" ? "#5B21B6" : "#1D4ED8", fontSize: 11, fontWeight: 800, padding: "2px 9px", borderRadius: 20 }}>{obj.type}</span>
              </div>
              <p style={{ fontSize: 13, color: C.g400, marginBottom: 10 }}>👤 {obj.owner} · ⏰ {obj.due}</p>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ flex: 1 }}><ProgressBar value={obj.progress} /></div>
                <span style={{ fontSize: 13, fontWeight: 800, minWidth: 38, color: obj.progress === 100 ? C.green : obj.progress < 50 ? C.red : C.amber }}>{obj.progress}%</span>
              </div>
            </div>
            <Badge status={obj.status} />
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── REPORTS ──────────────────────────────────────────────────────────────────
const ReportsView = () => {
  const deptData = [
    { dept: "Marketing",  score: 87 }, { dept: "Tecnología", score: 92 },
    { dept: "Ventas",     score: 74 }, { dept: "Finanzas",   score: 81 }, { dept: "RRHH", score: 89 },
  ];
  const evolution = [
    { mes: "Sep 23", org: 74, top: 89 }, { mes: "Oct 23", org: 76, top: 90 },
    { mes: "Nov 23", org: 79, top: 91 }, { mes: "Dic 23", org: 81, top: 93 },
    { mes: "Ene 24", org: 83, top: 94 }, { mes: "Feb 24", org: 83, top: 95 },
  ];
  return (
    <div style={{ padding: "28px 30px" }} className="fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: C.g800 }}>📈 Reportes</h1>
          <p style={{ color: C.g400, fontSize: 14, marginTop: 4 }}>Análisis de desempeño organizacional</p>
        </div>
        <button style={{ background: C.navy, color: C.white, border: "none", borderRadius: 11, padding: "11px 22px", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>📄 Exportar PDF</button>
      </div>

      <div style={{ display: "flex", gap: 14, marginBottom: 22, flexWrap: "wrap" }}>
        {[
          { label: "Promedio general",    val: "83.4", unit: "/100",     color: C.amber  },
          { label: "Total evaluaciones",  val: "45",   unit: " este Q",  color: C.blue   },
          { label: "Tasa de completado",  val: "78%",  unit: "",         color: C.green  },
          { label: "Empleados evaluados", val: "38/47",unit: "",         color: C.orange },
        ].map((s, i) => (
          <div key={i} style={{ flex: 1, minWidth: 150, background: C.white, borderRadius: 13, padding: "18px 20px", border: `1px solid ${C.g200}` }}>
            <p style={{ fontSize: 11, color: C.g400, fontWeight: 700, marginBottom: 6 }}>{s.label.toUpperCase()}</p>
            <p style={{ fontSize: 24, fontWeight: 800, color: s.color }}>{s.val}<span style={{ fontSize: 13, color: C.g400 }}>{s.unit}</span></p>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "3fr 2fr", gap: 18, marginBottom: 18 }}>
        <div style={{ background: C.white, borderRadius: 14, padding: 22, border: `1px solid ${C.g200}` }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: C.g800, marginBottom: 14 }}>Desempeño por Departamento</h3>
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={deptData} barSize={34}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.g100} vertical={false} />
              <XAxis dataKey="dept" tick={{ fontSize: 11, fill: C.g400 }} axisLine={false} tickLine={false} />
              <YAxis domain={[60, 100]} tick={{ fontSize: 10, fill: C.g400 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 9, border: "none", boxShadow: "0 4px 16px rgba(0,0,0,.1)", fontSize: 12 }} formatter={v => [`${v}/100`, "Puntuación"]} />
              <Bar dataKey="score" radius={[6, 6, 0, 0]} fill={C.amber} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={{ background: C.white, borderRadius: 14, padding: 22, border: `1px solid ${C.g200}` }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: C.g800, marginBottom: 14 }}>Competencias — Org.</h3>
          <ResponsiveContainer width="100%" height={230}>
            <RadarChart data={COMPETENCIES}>
              <PolarGrid stroke={C.g200} />
              <PolarAngleAxis dataKey="name" tick={{ fontSize: 10, fill: C.g600 }} />
              <PolarRadiusAxis angle={90} domain={[0, 100]} tick={false} />
              <Radar dataKey="value" stroke={C.navy} fill={C.navy} fillOpacity={0.18} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ background: C.white, borderRadius: 14, padding: 22, border: `1px solid ${C.g200}` }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, color: C.g800, marginBottom: 14 }}>Evolución del Desempeño Organizacional</h3>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={evolution}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.g100} />
            <XAxis dataKey="mes" tick={{ fontSize: 11, fill: C.g400 }} axisLine={false} tickLine={false} />
            <YAxis domain={[65, 100]} tick={{ fontSize: 11, fill: C.g400 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: 9, border: "none", boxShadow: "0 4px 16px rgba(0,0,0,.1)", fontSize: 12 }} />
            <Legend />
            <Line type="monotone" dataKey="org" name="Promedio org." stroke={C.amber} strokeWidth={2.5} dot={{ fill: C.amber, r: 4 }} />
            <Line type="monotone" dataKey="top" name="Top 10%"        stroke={C.green} strokeWidth={2} strokeDasharray="6 3" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

// ─── ADMIN ────────────────────────────────────────────────────────────────────
const AdminView = () => {
  const [tab, setTab] = useState("empleados");
  const ACOLORS = [C.amber, C.blue, C.green, C.orange, "#8B5CF6"];
  return (
    <div style={{ padding: "28px 30px" }} className="fade-in">
      <h1 style={{ fontSize: 22, fontWeight: 800, color: C.g800, marginBottom: 4 }}>⚙️ Administración</h1>
      <p style={{ color: C.g400, fontSize: 14, marginBottom: 22 }}>Gestión central del sistema</p>
      <div style={{ display: "flex", gap: 3, marginBottom: 22, background: C.g100, borderRadius: 11, padding: 4, width: "fit-content" }}>
        {[["empleados", "👥 Empleados"], ["empresas", "🏢 Empresas"], ["configuracion", "🔧 Configuración"]].map(([v, l]) => (
          <button key={v} onClick={() => setTab(v)} style={{
            padding: "8px 18px", borderRadius: 9, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 600,
            background: tab === v ? C.white : "transparent",
            color: tab === v ? C.g800 : C.g400,
            boxShadow: tab === v ? "0 1px 4px rgba(0,0,0,.09)" : "none", transition: "all .15s",
          }}>{l}</button>
        ))}
      </div>

      {tab === "empleados" && (
        <>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14, gap: 10, flexWrap: "wrap" }}>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <input type="text" placeholder="🔍 Buscar empleado..." style={{ padding: "9px 14px", borderRadius: 9, border: `1px solid ${C.g200}`, fontSize: 14, minWidth: 200 }} />
              <select style={{ padding: "9px 12px", borderRadius: 9, border: `1px solid ${C.g200}`, fontSize: 14 }}>
                <option>Todos los departamentos</option>
                {["Marketing","Tecnología","Ventas","Finanzas","RRHH"].map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <button style={{ background: C.amber, color: C.navy, border: "none", borderRadius: 10, padding: "9px 18px", fontSize: 14, fontWeight: 800, cursor: "pointer" }}>➕ Agregar empleado</button>
          </div>
          <div style={{ background: C.white, borderRadius: 14, border: `1px solid ${C.g200}`, overflow: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 600 }}>
              <thead>
                <tr style={{ background: C.g50 }}>
                  {["Empleado","Departamento","Posición","Puntaje","Estado","Acciones"].map(h => (
                    <th key={h} style={{ padding: "12px 18px", textAlign: "left", fontSize: 11, fontWeight: 700, color: C.g400, letterSpacing: .7 }}>{h.toUpperCase()}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {EMPLOYEES.map((emp, i) => (
                  <tr key={emp.id} style={{ borderTop: `1px solid ${C.g100}` }}>
                    <td style={{ padding: "13px 18px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <Avatar initials={emp.avatar} size={33} color={ACOLORS[i]} />
                        <div>
                          <p style={{ fontSize: 13, fontWeight: 700, color: C.g800 }}>{emp.name}</p>
                          <p style={{ fontSize: 11, color: C.g400 }}>ID: EMP-{100 + emp.id}</p>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "13px 18px", fontSize: 13, color: C.g600 }}>{emp.dept}</td>
                    <td style={{ padding: "13px 18px", fontSize: 13, color: C.g600 }}>{emp.position}</td>
                    <td style={{ padding: "13px 18px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ width: 56 }}><ProgressBar value={emp.score} /></div>
                        <span style={{ fontSize: 13, fontWeight: 800, color: emp.score >= 85 ? C.green : C.amber }}>{emp.score}</span>
                      </div>
                    </td>
                    <td style={{ padding: "13px 18px" }}><Badge status="completada" /></td>
                    <td style={{ padding: "13px 18px" }}>
                      <div style={{ display: "flex", gap: 5 }}>
                        {["📋","✏️","🗑️"].map((ic, j) => (
                          <button key={j} style={{ background: C.g100, border: "none", borderRadius: 7, padding: "5px 9px", cursor: "pointer", fontSize: 13 }}>{ic}</button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "empresas" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 14 }}>
          {[
            { name: "Empresa A — Retail", employees: 47,  plan: "Pro",        score: 83, color: C.blue    },
            { name: "Empresa B — Tech",   employees: 120, plan: "Enterprise", score: 91, color: "#8B5CF6" },
            { name: "Empresa C — Salud",  employees: 25,  plan: "Starter",    score: 76, color: C.green   },
          ].map((co, i) => (
            <div key={i} style={{ background: C.white, borderRadius: 15, padding: 22, border: `1px solid ${C.g200}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: co.color + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>🏢</div>
                <span style={{ background: co.plan === "Enterprise" ? C.navy : co.plan === "Pro" ? "#FEF3C7" : "#F0FDF4", color: co.plan === "Enterprise" ? C.amberL : co.plan === "Pro" ? "#92400E" : "#166534", fontSize: 11, fontWeight: 800, padding: "3px 10px", borderRadius: 20 }}>{co.plan}</span>
              </div>
              <h3 style={{ fontSize: 14, fontWeight: 800, color: C.g800, marginBottom: 4 }}>{co.name}</h3>
              <p style={{ fontSize: 13, color: C.g400, marginBottom: 14 }}>👥 {co.employees} empleados</p>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                  <span style={{ fontSize: 12, color: C.g400 }}>Desempeño promedio</span>
                  <span style={{ fontSize: 12, fontWeight: 800, color: co.color }}>{co.score}/100</span>
                </div>
                <ProgressBar value={co.score} color={co.color} />
              </div>
            </div>
          ))}
          <button style={{ background: C.white, borderRadius: 15, padding: 22, border: `2px dashed ${C.g200}`, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, color: C.g400, fontSize: 14, fontWeight: 600, minHeight: 160 }}>
            <span style={{ fontSize: 30 }}>➕</span>Agregar empresa cliente
          </button>
        </div>
      )}

      {tab === "configuracion" && (
        <div style={{ background: C.white, borderRadius: 15, padding: 28, border: `1px solid ${C.g200}`, maxWidth: 560 }}>
          <h3 style={{ fontSize: 15, fontWeight: 800, color: C.g800, marginBottom: 20 }}>Configuración del sistema</h3>
          {[
            ["Nombre de la organización",      "Mi Empresa S.A."],
            ["Idioma del sistema",              "Español"],
            ["Moneda",                          "USD"],
            ["Ciclo de evaluación por defecto", "Trimestral"],
          ].map(([lbl, val]) => (
            <div key={lbl} style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: C.g600, display: "block", marginBottom: 5 }}>{lbl}</label>
              <input defaultValue={val} style={{ width: "100%", padding: "9px 13px", borderRadius: 9, border: `1px solid ${C.g200}`, fontSize: 14, boxSizing: "border-box" }} />
            </div>
          ))}
          <p style={{ fontSize: 13, fontWeight: 700, color: C.g600, margin: "18px 0 10px" }}>Notificaciones activas</p>
          {["Email al completar evaluación","Alerta de objetivos vencidos","Recordatorio semanal de pendientes"].map((n, i) => (
            <label key={i} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10, cursor: "pointer" }}>
              <input type="checkbox" defaultChecked={i < 2} style={{ width: 15, height: 15, accentColor: C.amber }} />
              <span style={{ fontSize: 14, color: C.g600 }}>{n}</span>
            </label>
          ))}
          <button style={{ background: C.amber, color: C.navy, border: "none", borderRadius: 11, padding: "12px 24px", fontSize: 14, fontWeight: 800, cursor: "pointer", marginTop: 10 }}>Guardar cambios</button>
        </div>
      )}
    </div>
  );
};

// ─── ROOT APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState("dashboard");

  if (!user) return <LoginView onLogin={(u) => { setUser(u); setView("dashboard"); }} />;

  const views = {
    dashboard:    <DashboardView    user={user} />,
    evaluaciones: <EvaluationsView  setView={setView} />,
    "eval-form":  <EvalFormView     setView={setView} />,
    objetivos:    <ObjectivesView />,
    reportes:     <ReportsView />,
    admin:        <AdminView />,
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: C.g50 }}>
      <style>{GLOBAL_CSS}</style>
      <Sidebar user={user} active={view} setView={setView} onLogout={() => { setUser(null); setView("dashboard"); }} />
      <main style={{ flex: 1, overflowY: "auto", maxHeight: "100vh" }}>
        {views[view] ?? views.dashboard}
      </main>
    </div>
  );
}
