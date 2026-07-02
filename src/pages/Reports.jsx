import { useState, useMemo } from "react";
import { useApp } from "../AppContext";
import { SecHd, Badge, Empty, KPI } from "../components/UI";
import { fmt, monthKey, getMonthLabel, groupSalesBy, groupItemCount, buildWorkbook, downloadXLSX } from "../utils/helpers";

export default function Reports() {
  const { data } = useApp();
  const allSales = useMemo(() => Object.values(data.sales), [data.sales]);
  const allExp   = useMemo(() => Object.values(data.expenses), [data.expenses]);
  const allPay   = useMemo(() => Object.values(data.payments), [data.payments]);

  const allMonths = useMemo(() => {
    const s = new Set([
      ...allSales.map(s => (s.date || "").slice(0, 7)),
      ...allExp.map(e => (e.date || "").slice(0, 7)),
    ].filter(Boolean));
    return [...s].sort().reverse();
  }, [allSales, allExp]);

  const [month, setMonth] = useState(monthKey());

  const mSales = useMemo(() => allSales.filter(s => (s.date || "").startsWith(month)), [allSales, month]);
  const mExp   = useMemo(() => allExp.filter(e => (e.date || "").startsWith(month)), [allExp, month]);
  const mPay   = useMemo(() => allPay.filter(p => (p.date || "").startsWith(month)), [allPay, month]);

  const rev    = mSales.reduce((s, x) => s + (x.amount || 0), 0);
  const expT   = mExp.reduce((s, x) => s + (x.amount || 0), 0);
  const profit = rev - expT;
  const margin = rev > 0 ? Math.round((profit / rev) * 100) : 0;

  const topItems  = groupItemCount(mSales).slice(0, 10);
  const catRev    = groupSalesBy(mSales, "cat");
  const expByCat  = groupSalesBy(mExp, "category");
  const maxCatRev = Math.max(...catRev.map(([, v]) => v), 1);
  const maxExpCat = Math.max(...expByCat.map(([, v]) => v), 1);

  const cash   = mPay.filter(p => p.type === "cash").reduce((s, p) => s + (p.amount || 0), 0);
  const online = mPay.filter(p => p.type === "online").reduce((s, p) => s + (p.amount || 0), 0);

  // 6-month trend
  const last6 = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => {
      const d = new Date();
      d.setMonth(d.getMonth() - 5 + i);
      const m = d.toISOString().slice(0, 7);
      const r = allSales.filter(s => (s.date || "").startsWith(m)).reduce((s, x) => s + (x.amount || 0), 0);
      const e = allExp.filter(x => (x.date || "").startsWith(m)).reduce((s, x) => s + (x.amount || 0), 0);
      return { m, r, e, p: r - e };
    });
  }, [allSales, allExp]);
  const maxTrend = Math.max(...last6.map(d => Math.max(d.r, d.e)), 1);

  const exportFull = () => {
    const sheets = [
      {
        name: "P&L Summary",
        rows: [
          ["Metric", "Value"],
          ["Month", month],
          ["Revenue", rev],
          ["Expenses", expT],
          ["Profit", profit],
          ["Profit Margin %", margin],
          ["Total orders", mSales.length],
          ["Cash collected", cash],
          ["Online collected", online],
        ],
      },
      {
        name: "Sales",
        rows: [
          ["Date", "Item", "Category", "Size", "Qty", "Unit Price", "Amount", "Notes"],
          ...mSales.map(s => [s.date, s.item, s.cat, s.size, s.qty, s.price, s.amount, s.note]),
        ],
      },
      {
        name: "Expenses",
        rows: [
          ["Date", "Category", "Description", "Amount", "Paid By"],
          ...mExp.map(e => [e.date, e.category, e.desc, e.amount, e.paidBy]),
        ],
      },
      {
        name: "Inventory",
        rows: [
          ["Name", "Category", "Unit", "Qty", "Reorder", "Cost", "Value"],
          ...Object.values(data.inventory).map(i => [i.name, i.category, i.unit, i.qty, i.reorder, i.cost, (i.cost || 0) * (i.qty || 0)]),
        ],
      },
      {
        name: "Payroll",
        rows: [
          ["Name", "Role", "Monthly Salary"],
          ...Object.values(data.staff).map(s => [s.name, s.role, s.salary]),
        ],
      },
    ];
    downloadXLSX(buildWorkbook(sheets), `maratha-report-${month}.xlsx`);
  };

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <label className="text-sm text-muted">Month:</label>
          <select className="field-input" style={{ width: 200 }} value={month} onChange={e => setMonth(e.target.value)}>
            {(allMonths.length ? allMonths : [monthKey()]).map(m => (
              <option key={m} value={m}>{getMonthLabel(m)}</option>
            ))}
          </select>
        </div>
        <button className="btn btn-accent" onClick={exportFull}>⬇ Export full report</button>
      </div>

      {/* KPIs */}
      <div className="g4 mb-12">
        <KPI value={fmt(rev)}    label="Revenue"       color="var(--success)" />
        <KPI value={fmt(expT)}   label="Expenses"      color="var(--danger)" />
        <KPI value={fmt(profit)} label="Net profit"    color={profit >= 0 ? "var(--success)" : "var(--danger)"} />
        <KPI value={`${margin}%`} label="Profit margin" color={margin >= 0 ? "var(--success)" : "var(--danger)"} />
      </div>

      {/* 6-month trend chart */}
      <div className="card mb-12">
        <SecHd title="6-month trend" />
        <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 100 }}>
          {last6.map((d, i) => (
            <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
              <div style={{ display: "flex", gap: 3, alignItems: "flex-end", height: 80, width: "100%" }}>
                <div style={{ flex: 1, borderRadius: "3px 3px 0 0", minHeight: 4, height: `${Math.max(4, Math.round((d.r / maxTrend) * 75))}px`, background: "var(--success)", opacity: d.m === month ? 1 : 0.6 }} title={`Revenue ${fmt(d.r)}`} />
                <div style={{ flex: 1, borderRadius: "3px 3px 0 0", minHeight: 4, height: `${Math.max(4, Math.round((d.e / maxTrend) * 75))}px`, background: "var(--danger)", opacity: d.m === month ? 1 : 0.6 }} title={`Expenses ${fmt(d.e)}`} />
              </div>
              <div style={{ fontSize: 9, color: d.m === month ? "var(--accent)" : "var(--text-3)", fontWeight: d.m === month ? 700 : 400 }}>{d.m.slice(5)}</div>
              <div style={{ fontSize: 9, color: d.p >= 0 ? "var(--success)" : "var(--danger)" }}>
                {d.p >= 0 ? "+" : ""}{d.p >= 1000 ? Math.round(d.p / 1000) + "k" : d.p}
              </div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 14, marginTop: 8 }}>
          {[["Revenue", "var(--success)"], ["Expenses", "var(--danger)"]].map(([label, color]) => (
            <span key={label} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "var(--text-3)" }}>
              <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: 2, background: color }} />
              {label}
            </span>
          ))}
        </div>
      </div>

      <div className="g2 mb-12">
        {/* Top items */}
        <div className="card">
          <SecHd title="Top selling items" />
          {topItems.length === 0
            ? <Empty icon="📊" message="No sales data for this month" />
            : topItems.map(([name, qty], i) => (
              <div key={name} style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 0", borderBottom: "1px solid var(--border)" }}>
                <span className="text-xs text-muted" style={{ width: 20 }}>#{i + 1}</span>
                <span style={{ flex: 1, fontSize: 13 }}>{name}</span>
                <Badge type="green">{qty} sold</Badge>
              </div>
            ))
          }
        </div>

        {/* Payment split */}
        <div className="card">
          <SecHd title="Revenue by category" />
          {catRev.length === 0
            ? <Empty icon="🍽️" message="No sales data" />
            : catRev.map(([cat, amt]) => (
              <div key={cat} className="hbar-row">
                <span className="hbar-lbl">{cat}</span>
                <div className="hbar-track"><div className="hbar-fill" style={{ width: `${Math.round((amt / maxCatRev) * 100)}%`, background: "var(--accent)" }} /></div>
                <span className="hbar-val">{fmt(amt)}</span>
              </div>
            ))
          }

          <div className="divider" />
          <SecHd title="Payment modes" />
          {[["Cash", cash, "var(--success)"], ["Online / UPI", online, "var(--info)"]].map(([label, val, color]) => (
            <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: "1px solid var(--border)" }}>
              <span style={{ fontSize: 13, color: "var(--text-2)" }}>{label}</span>
              <b style={{ color }}>{fmt(val)}</b>
            </div>
          ))}
          <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", fontWeight: 600 }}>
            <span>Total collected</span>
            <span style={{ color: "var(--accent)" }}>{fmt(cash + online)}</span>
          </div>
        </div>
      </div>

      {/* Expense breakdown */}
      <div className="card mb-12">
        <SecHd title="Expenses by category" />
        {expByCat.length === 0
          ? <Empty icon="💸" message="No expenses this month" />
          : expByCat.map(([cat, amt]) => (
            <div key={cat} className="hbar-row">
              <span className="hbar-lbl">{cat}</span>
              <div className="hbar-track"><div className="hbar-fill" style={{ width: `${Math.round((amt / maxExpCat) * 100)}%`, background: "var(--warning)" }} /></div>
              <span className="hbar-val">{fmt(amt)}</span>
            </div>
          ))
        }
      </div>

      {/* Summary banner */}
      <div className="card" style={{
        background: profit >= 0 ? "var(--success-bg)" : "var(--danger-bg)",
        borderColor: profit >= 0 ? "var(--success-bd)" : "var(--danger-bd)",
      }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div className="text-sm" style={{ color: profit >= 0 ? "var(--success)" : "var(--danger)", marginBottom: 4 }}>
              {getMonthLabel(month)} — Final Summary
            </div>
            <div style={{ fontSize: 24, fontWeight: 700, color: profit >= 0 ? "var(--success)" : "var(--danger)" }}>
              {profit >= 0 ? "Profit" : "Loss"}: {fmt(Math.abs(profit))}
            </div>
            <div className="text-sm text-muted" style={{ marginTop: 4 }}>
              {mSales.length} orders · {margin}% margin · {fmt(rev)} revenue − {fmt(expT)} expenses
            </div>
          </div>
          <div style={{ fontSize: 40 }}>{profit >= 0 ? "📈" : "📉"}</div>
        </div>
      </div>
    </div>
  );
}
