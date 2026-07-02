import { useState } from "react";
import { useApp } from "../AppContext";

/* ── Toast display ── */
export function Toasts() {
  const { toasts } = useApp();
  return (
    <div className="toast-wrap">
      {toasts.map(t => (
        <div key={t.id} className={`toast ${t.type}`}>
          {t.type === "success" && "✓ "}
          {t.type === "error"   && "✕ "}
          {t.type === "info"    && "→ "}
          {t.message}
        </div>
      ))}
    </div>
  );
}

/* ── Modal wrapper ── */
export function Modal({ title, onClose, children, wide }) {
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={wide ? { maxWidth: 620 } : {}}>
        <div className="modal-title">{title}</div>
        {children}
      </div>
    </div>
  );
}

/* ── Confirm dialog ── */
export function ConfirmModal({ message, onConfirm, onCancel, danger }) {
  return (
    <Modal title="Confirm action" onClose={onCancel}>
      <p style={{ fontSize: 14, color: "var(--text-2)", marginBottom: 20, lineHeight: 1.6 }}>{message}</p>
      <div className="modal-footer">
        <button className="btn" onClick={onCancel}>Cancel</button>
        <button className={`btn ${danger ? "btn-danger" : "btn-accent"}`} onClick={onConfirm}>
          {danger ? "Delete" : "Confirm"}
        </button>
      </div>
    </Modal>
  );
}

/* ── Stat KPI card ── */
export function KPI({ value, label, delta, color, sub }) {
  return (
    <div className="card-sm">
      <div className="kpi-val" style={{ color: color || "var(--text-1)" }}>{value}</div>
      <div className="kpi-lbl">{label}</div>
      {delta != null && (
        <div className="kpi-delta" style={{ color: delta >= 0 ? "var(--success)" : "var(--danger)" }}>
          {delta >= 0 ? "▲" : "▼"} {Math.abs(delta)}% vs last month
        </div>
      )}
      {sub && <div className="text-xs text-muted mt-12" style={{ marginTop: 3 }}>{sub}</div>}
    </div>
  );
}

/* ── Horizontal bar ── */
export function HBar({ label, value, max, color }) {
  const w = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="hbar-row">
      <span className="hbar-lbl">{label}</span>
      <div className="hbar-track"><div className="hbar-fill" style={{ width: `${w}%`, background: color || "var(--accent)" }} /></div>
      <span className="hbar-val">{value}</span>
    </div>
  );
}

/* ── Section header ── */
export function SecHd({ title, children }) {
  return (
    <div className="sec-hd">
      <h3>{title}</h3>
      <div className="flex gap-8">{children}</div>
    </div>
  );
}

/* ── Field wrapper ── */
export function Field({ label, children, error }) {
  return (
    <div className="field">
      <label className="field-label">{label}</label>
      {children}
      {error && <div className="text-xs text-danger" style={{ marginTop: 3 }}>{error}</div>}
    </div>
  );
}

/* ── Badge ── */
export function Badge({ children, type = "gray" }) {
  return <span className={`badge badge-${type}`}>{children}</span>;
}

/* ── Empty state ── */
export function Empty({ icon, message, sub }) {
  return (
    <div className="empty-state">
      {icon && <div className="empty-icon">{icon}</div>}
      <div>{message}</div>
      {sub && <div className="text-xs text-muted" style={{ marginTop: 6 }}>{sub}</div>}
    </div>
  );
}

/* ── Spinner ── */
export function Spinner() {
  return <div style={{ display: "flex", justifyContent: "center", padding: 40 }}><div className="spinner" /></div>;
}

/* ── Progress bar ── */
export function ProgBar({ value, max, color }) {
  const w = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="prog-track">
      <div className="prog-fill" style={{ width: `${w}%`, background: color || "var(--accent)" }} />
    </div>
  );
}

/* ── 7-day vertical bar chart ── */
export function BarChart7({ data, todayKey }) {
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <div className="bar-chart">
      {data.map((d, i) => (
        <div className="bar-col" key={i}>
          <div style={{ fontSize: 9, color: "var(--text-3)", minHeight: 12 }}>
            {d.value > 0 ? (d.value >= 1000 ? Math.round(d.value / 1000) + "k" : d.value) : ""}
          </div>
          <div className="bar-fill" style={{
            height: `${Math.max(5, Math.round((d.value / max) * 65))}px`,
            background: d.key === todayKey ? "var(--accent)" : "var(--border-str)"
          }} />
          <div className="bar-lbl">{d.label}</div>
        </div>
      ))}
    </div>
  );
}

/* ── Tabs ── */
export function Tabs({ tabs, active, onChange }) {
  return (
    <div className="tabs-bar">
      {tabs.map(t => (
        <button key={t.id} className={`tab-btn ${active === t.id ? "active" : ""}`} onClick={() => onChange(t.id)}>
          {t.label}{t.count != null && t.count > 0 ? ` (${t.count})` : ""}
        </button>
      ))}
    </div>
  );
}
