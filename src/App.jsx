import { useState } from "react";
import { AppProvider, useApp } from "./AppContext";
import { Toasts, Spinner } from "./components/UI";
import Dashboard  from "./pages/Dashboard";
import POS        from "./pages/POS";
import Inventory  from "./pages/Inventory";
import { Expenses, Payments, Suppliers } from "./pages/Finance";
import Payroll    from "./pages/Payroll";
import Reports    from "./pages/Reports";
import { DayCloser, DataCleanup } from "./pages/DayAndCleanup";

const NAV = [
  { group: "Operations" },
  { id: "dashboard", icon: "📊", label: "Dashboard" },
  { id: "pos",       icon: "🧾", label: "Sales / POS" },
  { id: "daycloser", icon: "🌙", label: "Day Closer" },
  { group: "Finance" },
  { id: "inventory", icon: "📦", label: "Inventory",     badge: "low" },
  { id: "expenses",  icon: "💸", label: "Expenses" },
  { id: "payments",  icon: "💰", label: "Daily Payments" },
  { id: "suppliers", icon: "🚚", label: "Suppliers" },
  { group: "People & Reports" },
  { id: "payroll",   icon: "👥", label: "Payroll" },
  { id: "reports",   icon: "📈", label: "Reports" },
  { id: "cleanup",   icon: "🗄️", label: "Data & Cleanup" },
];

const PAGE_TITLES = {
  dashboard: "Dashboard",
  pos:       "Sales / POS",
  daycloser: "Day Closer",
  inventory: "Inventory",
  expenses:  "Expenses",
  payments:  "Daily Payments",
  suppliers: "Supplier Ledger",
  payroll:   "Payroll",
  reports:   "P&L Reports",
  cleanup:   "Data & Cleanup",
};

const PAGES = {
  dashboard: Dashboard,
  pos:       POS,
  daycloser: DayCloser,
  inventory: Inventory,
  expenses:  Expenses,
  payments:  Payments,
  suppliers: Suppliers,
  payroll:   Payroll,
  reports:   Reports,
  cleanup:   DataCleanup,
};

function Shell() {
  const { data, loading } = useApp();
  const [page, setPage]   = useState("dashboard");
  const [mobileNav, setMobileNav] = useState(false);

  const lowStockCount = Object.values(data.inventory).filter(i => i.qty <= i.reorder).length;
  const newDay = !Object.values(data.daySummaries).find(s => s.date === new Date().toISOString().slice(0, 10));

  const PageComponent = PAGES[page] || Dashboard;

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", flexDirection: "column", gap: 14 }}>
        <div className="spinner" style={{ width: 32, height: 32 }} />
        <div style={{ color: "var(--text-3)", fontSize: 13 }}>Loading Maratha Dhaba BMS…</div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sb-brand">
          <h2>Maratha Dhaba</h2>
          <p>Business Manager · v2.0</p>
        </div>
        <div className="sb-scroll">
          {NAV.map((item, idx) => {
            if (item.group) return <div key={idx} className="sb-group">{item.group}</div>;
            const badge = item.badge === "low" && lowStockCount > 0 ? lowStockCount : null;
            return (
              <button
                key={item.id}
                className={`sb-item ${page === item.id ? "active" : ""}`}
                onClick={() => { setPage(item.id); setMobileNav(false); }}
              >
                <span className="sb-icon">{item.icon}</span>
                <span style={{ flex: 1 }}>{item.label}</span>
                {badge && <span className="sb-badge">{badge}</span>}
                {item.id === "daycloser" && newDay && (
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--warning)", flexShrink: 0 }} title="Day not closed" />
                )}
              </button>
            );
          })}
        </div>
        <div className="sb-footer">
          <span className="sb-footer-logo">Maratha Dhaba</span>
          <span className="text-xs">Kanhan, Nagpur</span>
        </div>
      </aside>

      {/* Main area */}
      <div className="main-area">
        <div className="topbar">
          <span className="topbar-title">{PAGE_TITLES[page] || ""}</span>
          <div className="topbar-actions">
            {newDay && (
              <button className="btn btn-sm btn-warn" onClick={() => setPage("daycloser")}>
                🌙 Close today
              </button>
            )}
            {lowStockCount > 0 && (
              <button className="btn btn-sm btn-danger" onClick={() => setPage("inventory")}>
                ⚠ {lowStockCount} low stock
              </button>
            )}
            <span className="text-xs text-muted" style={{ marginLeft: 6 }}>
              {new Date().toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}
            </span>
          </div>
        </div>
        <div className="page-body">
          <PageComponent />
        </div>
      </div>

      <Toasts />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
