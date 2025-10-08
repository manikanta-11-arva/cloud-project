import React, { useState } from "react";
import { Cloud, UserCheck, StickyNote, ShoppingCart, LayoutDashboard, Shield, Sparkles } from "lucide-react";

// A‑Sync: GCP‑first UI prototype (no charts, no animations)
// Pages: Home, Inventory, Attendance, Smart Notes, Dashboard, About
// FRONTEND‑ONLY mock. Replace handlers with real GCP calls later.

const brand = { name: "A‑Sync", tagline: "Unified Cloud Management on GCP" };

type Item = { id: number; name: string; sku: string; qty: number; min: number; updatedAt: string };
type AttEvent = { type: "Clock In" | "Clock Out"; at: string };

const seedInventory: Item[] = [
  { id: 1, name: "Rice (10kg)", sku: "GR-001", qty: 8, min: 12, updatedAt: "2025-10-07" },
  { id: 2, name: "Wheat Flour (5kg)", sku: "GR-002", qty: 24, min: 10, updatedAt: "2025-10-07" },
  { id: 3, name: "Sugar (2kg)", sku: "GR-003", qty: 5, min: 8, updatedAt: "2025-10-06" },
  { id: 4, name: "Cooking Oil (1L)", sku: "GR-004", qty: 14, min: 10, updatedAt: "2025-10-06" },
];

const dashboardCards = [
  { title: "Low‑stock Alerts", value: 2, icon: ShoppingCart },
  { title: "Attendance %", value: 82, icon: UserCheck },
  { title: "Notes This Week", value: 14, icon: StickyNote },
  { title: "AI Actions", value: 7, icon: Sparkles },
];

// ---------------------- Utilities ----------------------
function extractSummaryAndActions(text: string): { summary: string; actions: string[] } {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const summary = (words.slice(0, 40).join(" ") + (words.length > 40 ? "…" : "")) || "(No content)";
  const keywords = ["review", "call", "email", "update", "deploy", "fix", "buy", "order", "schedule", "meet", "prepare"];
  const sentences = text
    .split(/\r?\n|[.;]/) // ✅ use escaped newline; avoid unterminated string
    .map((v) => v.trim())
    .filter(Boolean);
  const actions = sentences.filter((v) => keywords.some((k) => v.toLowerCase().includes(k)));
  return { summary, actions };
}

// Small, non‑blocking test helper
function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg);
}
function runSanityTests() {
  console.group("A‑Sync prototype: sanity tests");
  // Test 1: summary & actions handle newlines/dots/semicolons
  const sample = "Call client; update docs.\nPrepare deck and email team";
  const r1 = extractSummaryAndActions(sample);
  assert(r1.summary.toLowerCase().startsWith("call client"), "summary should begin with first words");
  assert(r1.actions.length >= 3, "should extract at least 3 action lines");
  assert(r1.actions.some((a) => /call client/i.test(a)), "actions should include 'Call client'");

  // Test 2: date format used for inventory items (YYYY-MM-DD)
  const today = new Date().toISOString().slice(0, 10);
  assert(/^\d{4}-\d{2}-\d{2}$/.test(today), "date format should be YYYY-MM-DD");

  console.log("All tests passed ✅");
  console.groupEnd();
}
try { runSanityTests(); } catch (e) { console.error("Test failure ❌", e); }

// ---------------------- UI bits ----------------------
function Section({ title, subtitle, icon: Icon }: { title: string; subtitle?: string; icon?: any }) {
  return (
    <div className="flex items-center gap-3 mb-6">
      {Icon ? <Icon className="w-6 h-6 text-gray-700" /> : null}
      <div>
        <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
        {subtitle ? <p className="text-sm text-gray-500">{subtitle}</p> : null}
      </div>
    </div>
  );
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`bg-white/70 backdrop-blur rounded-2xl shadow-sm border border-gray-100 p-5 ${className}`}>{children}</div>;
}

function Pill({ children, tone = "info" }: { children: React.ReactNode; tone?: "info" | "warn" | "ok" | "danger" }) {
  const tones: Record<string, string> = {
    info: "bg-blue-50 text-blue-700",
    warn: "bg-amber-50 text-amber-700",
    ok: "bg-emerald-50 text-emerald-700",
    danger: "bg-rose-50 text-rose-700",
  };
  return <span className={`px-2 py-1 rounded-full text-xs font-medium ${tones[tone]}`}>{children}</span>;
}

function Nav({ current, setCurrent }: { current: string; setCurrent: (k: string) => void }) {
  const tabs = [
    { key: "home", label: "Home", icon: LayoutDashboard },
    { key: "inventory", label: "Inventory", icon: ShoppingCart },
    { key: "attendance", label: "Attendance", icon: UserCheck },
    { key: "notes", label: "Smart Notes", icon: StickyNote },
    { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { key: "about", label: "About", icon: Shield },
  ];
  return (
    <div className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b border-gray-100">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between py-3">
          <div className="flex items-center gap-2">
            <Cloud className="w-6 h-6 text-blue-600" />
            <span className="font-semibold">{brand.name}</span>
            <span className="text-xs text-gray-500">{brand.tagline}</span>
          </div>
          <div className="flex items-center gap-1">
            {tabs.map((t) => (
              <button
                key={t.key}
                onClick={() => setCurrent(t.key)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition-all hover:bg-gray-100 ${
                  current === t.key ? "bg-gray-900 text-white hover:bg-gray-900" : "text-gray-700"
                }`}
                title={t.label}
              >
                <t.icon className="w-4 h-4" />
                <span className="hidden sm:inline">{t.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------- Pages ----------------------
function HomePage({ goInventory }: { goInventory: () => void }) {
  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="grid lg:grid-cols-2 gap-6 items-center">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">
            {brand.name}: <span className="text-blue-600">GCP</span> Prototype
          </h1>
          <p className="mt-4 text-gray-600">Minimal demo — Inventory add, Attendance clock in/out, Smart Notes with Vertex AI.</p>
          <div className="mt-8 flex gap-3">
            <button onClick={goInventory} className="px-5 py-3 rounded-xl bg-blue-600 text-white font-medium shadow hover:bg-blue-700">
              Open Inventory
            </button>
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="px-5 py-3 rounded-xl bg-gray-100 text-gray-800 font-medium hover:bg-gray-200"
            >
              How to Use
            </a>
          </div>
        </div>
        <div>
          <Card>
            <Section title="Quick Start" subtitle="Three modules" icon={Cloud} />
            <ul className="space-y-3 text-gray-700">
              <li>• <strong>Inventory</strong> — Add items → see table.</li>
              <li>• <strong>Attendance</strong> — Clock In / Clock Out → see log.</li>
              <li>• <strong>Smart Notes</strong> — Type notes → Summarize (Vertex AI).</li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}

function InventoryPage() {
  const [items, setItems] = useState<Item[]>(seedInventory);
  const [form, setForm] = useState({ name: "", sku: "", qty: "", min: "" });

  const addItem = () => {
    if (!form.name || !form.sku) return;
    const newItem: Item = {
      id: Date.now(),
      name: form.name,
      sku: form.sku,
      qty: Number(form.qty || 0),
      min: Number(form.min || 0),
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    setItems([newItem, ...items]);
    setForm({ name: "", sku: "", qty: "", min: "" });
  };

  const lowStock = items.filter((i) => i.qty < i.min).length;

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <Section title="Inventory" subtitle="Add items only (Cloud SQL in production)" icon={ShoppingCart} />
      <div className="grid lg:grid-cols-3 gap-4">
        <Card>
          <h3 className="font-semibold mb-2">Add Item</h3>
          <div className="space-y-2">
            <input className="w-full px-3 py-2 rounded-lg border" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input className="w-full px-3 py-2 rounded-lg border" placeholder="SKU" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
            <div className="grid grid-cols-2 gap-2">
              <input className="w-full px-3 py-2 rounded-lg border" placeholder="Qty" value={form.qty} onChange={(e) => setForm({ ...form, qty: e.target.value })} />
              <input className="w-full px-3 py-2 rounded-lg border" placeholder="Min" value={form.min} onChange={(e) => setForm({ ...form, min: e.target.value })} />
            </div>
            <button onClick={addItem} className="px-3 py-2 bg-gray-900 text-white rounded-lg text-sm">Add</button>
          </div>
        </Card>
        <Card>
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold">Items</h3>
            <Pill tone={lowStock ? "warn" : "ok"}>{lowStock} low‑stock</Pill>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500">
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">SKU</th>
                  <th className="py-2 pr-4">Qty</th>
                  <th className="py-2 pr-4">Min</th>
                  <th className="py-2 pr-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {items.map((r) => {
                  const isLow = r.qty < r.min;
                  return (
                    <tr key={r.id} className="border-t border-gray-100">
                      <td className="py-2 pr-4">{r.name}</td>
                      <td className="py-2 pr-4 text-gray-500">{r.sku}</td>
                      <td className="py-2 pr-4">{r.qty}</td>
                      <td className="py-2 pr-4">{r.min}</td>
                      <td className="py-2 pr-4">{isLow ? <Pill tone="warn">Low</Pill> : <Pill tone="ok">OK</Pill>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
        <Card>
          <h3 className="font-semibold mb-2">Notes</h3>
          <p className="text-sm text-gray-600">Prototype only. In production, this page would write to Cloud SQL and trigger Cloud Functions for reorder events.</p>
        </Card>
      </div>
    </div>
  );
}

function AttendancePage() {
  const [log, setLog] = useState<AttEvent[]>([]);
  const stamp = (type: AttEvent["type"]) => {
    const t = new Date();
    setLog([{ type, at: t.toLocaleString() }, ...log]);
  };
  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <Section title="Attendance" subtitle="Clock In / Clock Out (Cloud Identity + Functions in prod)" icon={UserCheck} />
      <div className="grid lg:grid-cols-3 gap-4">
        <Card>
          <h3 className="font-semibold mb-2">Controls</h3>
          <div className="flex gap-2">
            <button onClick={() => stamp("Clock In")} className="px-3 py-2 bg-emerald-600 text-white rounded-lg text-sm">Clock In</button>
            <button onClick={() => stamp("Clock Out")} className="px-3 py-2 bg-rose-600 text-white rounded-lg text-sm">Clock Out</button>
          </div>
          <p className="text-xs text-gray-500 mt-2">Login/Logout semantics; production would verify user via Cloud Identity and write an event via Cloud Functions.</p>
        </Card>
        <Card className="col-span-2">
          <h3 className="font-semibold mb-2">Log</h3>
          {log.length === 0 ? (
            <p className="text-sm text-gray-500">No events yet.</p>
          ) : (
            <ul className="divide-y">
              {log.map((e, i) => (
                <li key={i} className="py-2 text-sm flex justify-between"><span>{e.type}</span><span className="text-gray-500">{e.at}</span></li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

function SmartNotesPage() {
  const [text, setText] = useState("");
  const [summary, setSummary] = useState("");
  const [actions, setActions] = useState<string[]>([]);

  const summarizeWithVertex = () => {
    const r = extractSummaryAndActions(text);
    setSummary(r.summary);
    setActions(r.actions);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <Section title="Smart Notes" subtitle="Uses Vertex AI (simulated here)" icon={StickyNote} />
      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <h3 className="font-semibold mb-2">Notes</h3>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type notes here. In production: Speech‑to‑Text → Vertex AI summarise + actions."
            className="w-full h-48 px-3 py-2 rounded-lg border border-gray-200 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          />
          <button onClick={summarizeWithVertex} className="mt-3 px-3 py-2 bg-blue-600 text-white rounded-lg text-sm">Summarize with Vertex AI</button>
        </Card>
        <div className="space-y-4">
          <Card>
            <h3 className="font-semibold mb-2">Summary</h3>
            <p className="text-sm text-gray-700 whitespace-pre-wrap">{summary || "—"}</p>
          </Card>
          <Card>
            <h3 className="font-semibold mb-2">Action Items</h3>
            {actions.length === 0 ? (
              <p className="text-sm text-gray-500">—</p>
            ) : (
              <ul className="list-disc pl-5 space-y-1 text-sm text-gray-700">
                {actions.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

function DashboardPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <Section title="Dashboard" subtitle="KPIs; connect to Looker in production" icon={LayoutDashboard} />
      <div className="grid md:grid-cols-4 gap-4">
        {dashboardCards.map((c, i) => (
          <Card key={i}>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-500">{c.title}</div>
                <div className="text-2xl font-semibold">{c.value}</div>
              </div>
              <c.icon className="w-6 h-6 text-gray-700" />
            </div>
          </Card>
        ))}
      </div>
      <Card>
        <h3 className="font-semibold mb-2 mt-6">Next Steps</h3>
        <ul className="list-disc pl-5 text-sm text-gray-700 space-y-1">
          <li>Publish charts to Looker connected to BigQuery.</li>
          <li>Expose read APIs via Cloud Run and hydrate this page.</li>
          <li>Add role‑based KPIs (admin vs. staff).</li>
        </ul>
      </Card>
    </div>
  );
}

function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <Section title="About A‑Sync" subtitle="GCP‑first unified platform" icon={Shield} />
      <Card>
        <p className="text-gray-700 leading-relaxed">
          <strong>A‑Sync</strong> streamlines three critical functions — <em>Inventory</em>, <em>Attendance</em>, and <em>Smart Notes</em> — into a single
          cloud application. The production design uses <strong>Cloud SQL</strong> for transactions, <strong>BigQuery</strong> for analytics,
          <strong> Cloud Identity</strong> for authentication & access, <strong>Cloud Functions</strong> for serverless events, and <strong>Vertex AI</strong> for note
          understanding. Visual dashboards are delivered with <strong>Looker</strong>.
        </p>
        <div className="mt-4 grid sm:grid-cols-2 gap-3 text-sm text-gray-600">
          <div>
            <div className="font-semibold">Tech Stack</div>
            <ul className="list-disc pl-5">
              <li>Frontend: React + Tailwind (this prototype)</li>
              <li>APIs: Cloud Run / Functions (future)</li>
              <li>DB: Cloud SQL (MySQL/Postgres)</li>
              <li>Analytics: BigQuery</li>
              <li>Identity: Cloud Identity / IAM</li>
            </ul>
          </div>
          <div>
            <div className="font-semibold">Next Steps</div>
            <ul className="list-disc pl-5">
              <li>Wire APIs to Cloud Functions</li>
              <li>Serve via Cloud Run or Firebase Hosting</li>
              <li>Connect charts to BigQuery</li>
              <li>Publish analytics to Looker</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}

export default function ASyncGCPPrototype() {
  const [current, setCurrent] = useState("home");
  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 text-gray-900">
      <Nav current={current} setCurrent={setCurrent} />

      {current === "home" && <HomePage goInventory={() => setCurrent("inventory")} />}
      {current === "inventory" && <InventoryPage />}
      {current === "attendance" && <AttendancePage />}
      {current === "notes" && <SmartNotesPage />}
      {current === "dashboard" && <DashboardPage />}
      {current === "about" && <AboutPage />}

      <footer className="mt-16 border-t border-gray-100">
        <div className="max-w-6xl mx-auto px-4 py-6 text-sm text-gray-500 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>© {new Date().getFullYear()} {brand.name} • Demo Prototype</div>
          <div className="flex items-center gap-2">
            <Cloud className="w-4 h-4" />
            <span>Powered by Google Cloud (concept)</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
