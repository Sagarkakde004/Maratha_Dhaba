import { useState, useMemo } from "react";
import { useApp } from "../AppContext";
import { SecHd, Badge, Field, Empty } from "../components/UI";
import { fmt, today, monthKey, buildWorkbook, downloadXLSX } from "../utils/helpers";

/* ══════════ DAY CLOSER ══════════ */
export function DayCloser() {
  const { data, dbPush, dbDel, toast } = useApp();
  const [note, setNote]       = useState("");
  const [actualCash, setActual] = useState("");
  const [closing, setClosing]   = useState(false);

  const allSales = useMemo(() => Object.values(data.sales), [data.sales]);
  const allExp   = useMemo(() => Object.values(data.expenses), [data.expenses]);
  const allPay   = useMemo(() => Object.values(data.payments), [data.payments]);

  const todayStr  = today();
  const todaySales = allSales.filter(s => s.date === todayStr);
  const todayExp   = allExp.filter(e => e.date === todayStr);
  const todayPay   = allPay.filter(p => p.date === todayStr);

  const rev     = todaySales.reduce((s, x) => s + (x.amount || 0), 0);
  const cash    = todayPay.filter(p => p.type === "cash").reduce((s, p) => s + (p.amount || 0), 0);
  const online  = todayPay.filter(p => p.type === "online").reduce((s, p) => s + (p.amount || 0), 0);
  const expT    = todayExp.reduce((s, e) => s + (e.amount || 0), 0);
  const diff    = rev - (cash + online);

  const catBreak = {};
  todaySales.forEach(s => { catBreak[s.cat || "other"] = (catBreak[s.cat || "other"] || 0) + (s.amount || 0); });

  const dayClosed = Object.entries(data.daySummaries).find(([, s]) => s.date === todayStr);

  const closeDay = async () => {
    setClosing(true);
    await dbPush("daySummaries", {
      date: todayStr,
      revenue: rev,
      cash,
      online,
      expenses: expT,
      actualCash: parseFloat(actualCash) || cash,
      note,
      closedAt: new Date().toISOString(),
    });
    toast("Day closed successfully", "success");
    setClosing(false);
  };

  const reopenDay = async () => {
    if (!dayClosed) return;
    if (!window.confirm("Reopen today's day?")) return;
    await dbDel(`daySummaries/${dayClosed[0]}`);
    toast("Day reopened", "info");
  };

  if (dayClosed) {
    const ds = dayClosed[1];
    return (
      <div style={{ maxWidth: 520, margin: "0 auto" }}>
        <div className="card" style={{ textAlign: "center", borderColor: "var(--success-bd)", background: "var(--success-bg)" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>✅</div>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 700, color: "var(--success)", marginBottom: 4 }}>
            Day Closed — {ds.date}
          </div>
          <div className="text-sm text-muted" style={{ marginBottom: 20 }}>
            Closed at {(ds.closedAt || "").slice(11, 16)}
          </div>
          <div className="g2 mb-12">
            <div className="card-sm"><div className="kpi-val text-accent">{fmt(ds.revenue)}</div><div className="kpi-lbl">Revenue</div></div>
            <div className="card-sm"><div className="kpi-val">{fmt((ds.cash || 0) + (ds.online || 0))}</div><div className="kpi-lbl">Collected</div></div>
          </div>
          <div className="g2 mb-12">
            <div className="card-sm"><div className="kpi-val text-success">{fmt(ds.cash || 0)}</div><div className="kpi-lbl">Cash</div></div>
            <div className="card-sm"><div className="kpi-val" style={{ color: "var(--info)" }}>{fmt(ds.online || 0)}</div><div className="kpi-lbl">Online</div></div>
          </div>
          {ds.note && (
            <div style={{ padding: "10px 14px", background: "var(--bg-raised)", borderRadius: "var(--radius)", marginBottom: 14, fontSize: 13, color: "var(--text-2)", textAlign: "left" }}>
              <span className="text-xs text-muted">Note: </span>{ds.note}
            </div>
          )}
          <button className="btn btn-full" onClick={reopenDay}>Reopen day</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 540, margin: "0 auto" }}>
      {/* Summary */}
      <div className="card mb-12">
        <SecHd title={`Today's summary — ${todayStr}`} />
        <div className="g2 mb-12">
          <div className="card-sm"><div className="kpi-val text-accent">{fmt(rev)}</div><div className="kpi-lbl">Total sales recorded</div></div>
          <div className="card-sm"><div className="kpi-val">{fmt(cash + online)}</div><div className="kpi-lbl">Total collected</div></div>
        </div>
        <div className="g2 mb-12">
          <div className="card-sm"><div className="kpi-val text-success">{fmt(cash)}</div><div className="kpi-lbl">Cash</div></div>
          <div className="card-sm"><div className="kpi-val" style={{ color: "var(--info)" }}>{fmt(online)}</div><div className="kpi-lbl">Online / UPI</div></div>
        </div>

        {/* Difference alert */}
        <div style={{
          padding: "10px 14px", borderRadius: "var(--radius)", marginBottom: 14,
          background: Math.abs(diff) < 50 ? "var(--success-bg)" : "var(--warn-bg)",
          borderLeft: `3px solid ${Math.abs(diff) < 50 ? "var(--success)" : "var(--warning)"}`,
        }}>
          <div className="text-xs" style={{ color: Math.abs(diff) < 50 ? "var(--success)" : "var(--warning)", marginBottom: 2 }}>
            {Math.abs(diff) < 50 ? "Sales match collections" : "Difference detected"}
          </div>
          <div style={{ fontSize: 14, fontWeight: 600, color: Math.abs(diff) < 50 ? "var(--success)" : "var(--warning)" }}>
            {diff === 0 ? "Balanced" : diff > 0 ? `Short by ${fmt(diff)}` : `Extra ${fmt(Math.abs(diff))}`}
          </div>
        </div>

        {/* Category breakdown */}
        <div className="text-xs text-muted mb-12" style={{ marginBottom: 8 }}>Sales by category</div>
        {Object.entries(catBreak).length === 0
          ? <div className="text-sm text-muted">No sales recorded today</div>
          : Object.entries(catBreak).map(([cat, amt]) => (
            <div key={cat} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, padding: "4px 0", borderBottom: "1px solid var(--border)" }}>
              <span style={{ color: "var(--text-2)" }}>{cat}</span>
              <span style={{ fontWeight: 500 }}>{fmt(amt)}</span>
            </div>
          ))
        }

        <div className="divider" />
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
          <span className="text-muted">Today's expenses</span>
          <span style={{ color: "var(--danger)", fontWeight: 500 }}>{fmt(expT)}</span>
        </div>
      </div>

      {/* Close form */}
      <div className="card">
        <SecHd title="Close the day" />
        <Field label="Actual cash in hand (₹)">
          <input className="field-input" type="number" value={actualCash} onChange={e => setActual(e.target.value)} placeholder={String(cash)} />
        </Field>
        {actualCash && Math.abs(parseFloat(actualCash) - cash) > 10 && (
          <div className="alert alert-warn mb-12">
            Cash discrepancy: expected {fmt(cash)}, actual {fmt(actualCash)} — difference {fmt(Math.abs(parseFloat(actualCash) - cash))}
          </div>
        )}
        <Field label="Day notes (optional)">
          <textarea className="field-input" rows={2} value={note} onChange={e => setNote(e.target.value)} placeholder="Special events, issues, remarks…" />
        </Field>
        <button className="btn btn-accent btn-full" onClick={closeDay} disabled={closing}>
          {closing ? "Closing…" : `🌙 Close day for ${todayStr}`}
        </button>
      </div>
    </div>
  );
}

/* ══════════ DATA CLEANUP ══════════ */
export function DataCleanup() {
  const { data, dbDel, toast } = useApp();
  const [exportMonth, setExportMonth] = useState("");
  const [deleteMonth, setDeleteMonth] = useState("");
  const [working, setWorking] = useState(false);

  const allSales = Object.values(data.sales);
  const allExp   = Object.values(data.expenses);
  const allPay   = Object.values(data.payments);

  const allMonths = useMemo(() => {
    const s = new Set([...allSales, ...allExp, ...allPay].map(x => (x.date || "").slice(0, 7)).filter(Boolean));
    return [...s].sort();
  }, [allSales, allExp, allPay]);

  const oldMonths = allMonths.filter(m => m !== monthKey() && m !== (() => { const d = new Date(); d.setMonth(d.getMonth() - 1); return d.toISOString().slice(0, 7); })());

  const exportAllData = () => {
    const sheets = [
      { name: "All Sales",    rows: [["Date","Item","Cat","Size","Qty","Amount"], ...allSales.map(s => [s.date,s.item,s.cat,s.size,s.qty,s.amount])] },
      { name: "All Expenses", rows: [["Date","Category","Description","Amount"], ...allExp.map(e => [e.date,e.category,e.desc,e.amount])] },
      { name: "All Payments", rows: [["Date","Mode","Amount","Notes"], ...allPay.map(p => [p.date,p.type,p.amount,p.note])] },
      { name: "Inventory",    rows: [["Name","Unit","Qty","Cost"], ...Object.values(data.inventory).map(i => [i.name,i.unit,i.qty,i.cost])] },
      { name: "Staff",        rows: [["Name","Role","Salary"], ...Object.values(data.staff).map(s => [s.name,s.role,s.salary])] },
    ];
    downloadXLSX(buildWorkbook(sheets), `maratha-full-backup-${today()}.xlsx`);
    toast("Full backup exported", "success");
  };

  const archiveMonth = () => {
    const m = exportMonth;
    if (!m) { toast("Select a month to export", "error"); return; }
    const mS = allSales.filter(s => (s.date || "").startsWith(m));
    const mE = allExp.filter(e => (e.date || "").startsWith(m));
    const sheets = [
      { name: "Sales",    rows: [["Date","Item","Qty","Amount","Category"], ...mS.map(s => [s.date,s.item,s.qty,s.amount,s.cat])] },
      { name: "Expenses", rows: [["Date","Category","Description","Amount"], ...mE.map(e => [e.date,e.category,e.desc,e.amount])] },
    ];
    downloadXLSX(buildWorkbook(sheets), `maratha-archive-${m}.xlsx`);
    toast(`${m} exported`, "success");
  };

  const purgeMonth = async () => {
    const m = deleteMonth;
    if (!m) { toast("Select a month to delete", "error"); return; }
    if (!window.confirm(`DELETE all records for ${m}?\n\nMake sure you have already exported this month. This cannot be undone.`)) return;
    setWorking(true);
    const idsS = Object.entries(data.sales).filter(([, s]) => (s.date || "").startsWith(m)).map(([id]) => id);
    const idsE = Object.entries(data.expenses).filter(([, e]) => (e.date || "").startsWith(m)).map(([id]) => id);
    const idsP = Object.entries(data.payments).filter(([, p]) => (p.date || "").startsWith(m)).map(([id]) => id);
    await Promise.all([
      ...idsS.map(id => dbDel(`sales/${id}`)),
      ...idsE.map(id => dbDel(`expenses/${id}`)),
      ...idsP.map(id => dbDel(`payments/${id}`)),
    ]);
    toast(`Deleted ${idsS.length + idsE.length + idsP.length} records from ${m}`, "success");
    setWorking(false);
    setDeleteMonth("");
  };

  const factoryReset = async () => {
    const confirm1 = window.confirm("This will DELETE ALL sales, expenses, and payment records.\n\nInventory and staff will be kept.\n\nContinue?");
    if (!confirm1) return;
    const confirm2 = window.prompt('Type DELETE to confirm complete reset:');
    if (confirm2 !== "DELETE") { toast("Reset cancelled", "info"); return; }
    setWorking(true);
    await Promise.all([
      ...Object.keys(data.sales).map(id => dbDel(`sales/${id}`)),
      ...Object.keys(data.expenses).map(id => dbDel(`expenses/${id}`)),
      ...Object.keys(data.payments).map(id => dbDel(`payments/${id}`)),
      ...Object.keys(data.daySummaries).map(id => dbDel(`daySummaries/${id}`)),
    ]);
    toast("All records deleted. Inventory and staff intact.", "info");
    setWorking(false);
  };

  return (
    <div>
      {/* Stats */}
      <div className="g4 mb-12">
        <div className="card-sm"><div className="kpi-val">{Object.keys(data.sales).length}</div><div className="kpi-lbl">Sale records</div></div>
        <div className="card-sm"><div className="kpi-val">{Object.keys(data.expenses).length}</div><div className="kpi-lbl">Expense records</div></div>
        <div className="card-sm"><div className="kpi-val">{Object.keys(data.payments).length}</div><div className="kpi-lbl">Payment records</div></div>
        <div className="card-sm"><div className="kpi-val">{allMonths.length}</div><div className="kpi-lbl">Months on record</div></div>
      </div>

      {/* Data range */}
      <div className="card mb-12">
        <SecHd title="Data on Firebase" />
        <div style={{ display: "flex", gap: 24, flexWrap: "wrap", fontSize: 13, marginBottom: 12 }}>
          <div><span className="text-muted">Oldest month: </span><b>{allMonths[0] || "—"}</b></div>
          <div><span className="text-muted">Newest month: </span><b>{allMonths[allMonths.length - 1] || "—"}</b></div>
          <div><span className="text-muted">Months: </span><b>{allMonths.length}</b></div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {allMonths.map(m => (
            <Badge key={m} type={m === monthKey() ? "accent" : "gray"}>{m}</Badge>
          ))}
        </div>
      </div>

      <div className="g2 mb-12">
        {/* Archive & delete old month */}
        <div className="card">
          <SecHd title="Archive old month" />
          <p className="text-sm text-muted mb-12" style={{ lineHeight: 1.7, marginBottom: 12 }}>
            Export a month to Excel first, then delete it from Firebase to free space. Current month and last month are excluded for safety.
          </p>
          <Field label="Month to export">
            <select className="field-input" value={exportMonth} onChange={e => setExportMonth(e.target.value)}>
              <option value="">— select —</option>
              {allMonths.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </Field>
          <button className="btn btn-warn btn-full mb-12" onClick={archiveMonth} style={{ marginBottom: 10 }}>⬇ Step 1 — Export month to Excel</button>

          <Field label="Month to delete from Firebase">
            <select className="field-input" value={deleteMonth} onChange={e => setDeleteMonth(e.target.value)}>
              <option value="">— select —</option>
              {oldMonths.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </Field>
          <button className="btn btn-danger btn-full" onClick={purgeMonth} disabled={working}>
            {working ? "Deleting…" : "🗑 Step 2 — Delete month from Firebase"}
          </button>
        </div>

        {/* Bulk export & reset */}
        <div className="card">
          <SecHd title="Full data backup" />
          <p className="text-sm text-muted" style={{ lineHeight: 1.7, marginBottom: 14 }}>
            Download everything — all sales, expenses, payments, inventory, and staff — in one Excel file.
          </p>
          <button className="btn btn-accent btn-full mb-12" onClick={exportAllData} style={{ marginBottom: 14 }}>
            ⬇ Export full backup
          </button>

          <div className="divider" />

          <SecHd title="Factory reset" />
          <div className="alert alert-danger mb-12" style={{ marginBottom: 12 }}>
            Deletes ALL sales, expenses, and payment history. Inventory and staff are kept. Type DELETE to confirm.
          </div>
          <button className="btn btn-danger btn-full" onClick={factoryReset} disabled={working}>
            ⚠ Reset all records
          </button>
        </div>
      </div>
    </div>
  );
}
