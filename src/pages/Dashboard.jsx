import { useMemo } from "react";
import { useApp } from "../AppContext";
import { KPI, BarChart7, SecHd, Badge, Empty } from "../components/UI";
import { fmt, today, monthKey, prevMonth, last7Days, weekdayShort, groupSalesBy, groupItemCount } from "../utils/helpers";

export default function Dashboard() {
  const { data } = useApp();
  const { sales, expenses, payments, inventory, daySummaries } = data;

  const allSales = useMemo(() => Object.values(sales), [sales]);
  const allExp   = useMemo(() => Object.values(expenses), [expenses]);
  const allPay   = useMemo(() => Object.values(payments), [payments]);

  const todayStr = today();
  const mth      = monthKey();
  const pmth     = prevMonth();

  const todaySales = allSales.filter(s => s.date === todayStr);
  const mSales     = allSales.filter(s => (s.date || "").startsWith(mth));
  const pmSales    = allSales.filter(s => (s.date || "").startsWith(pmth));
  const mExp       = allExp.filter(e => (e.date || "").startsWith(mth));
  const pmExp      = allExp.filter(e => (e.date || "").startsWith(pmth));

  const todayRev = todaySales.reduce((s, x) => s + (x.amount || 0), 0);
  const mRev     = mSales.reduce((s, x) => s + (x.amount || 0), 0);
  const mExpT    = mExp.reduce((s, x) => s + (x.amount || 0), 0);
  const profit   = mRev - mExpT;
  const pmRev    = pmSales.reduce((s, x) => s + (x.amount || 0), 0);
  const pmProfit = pmRev - pmExp.reduce((s, x) => s + (x.amount || 0), 0);
  const delta    = pmProfit !== 0 ? Math.round(((profit - pmProfit) / Math.abs(pmProfit)) * 100) : 0;

  const todayPay  = allPay.filter(p => p.date === todayStr);
  const cashToday = todayPay.filter(p => p.type === "cash").reduce((s, p) => s + (p.amount || 0), 0);
  const onlToday  = todayPay.filter(p => p.type === "online").reduce((s, p) => s + (p.amount || 0), 0);

  const d7  = last7Days();
  const d7r = d7.map(d => ({ key: d, label: weekdayShort(d), value: allSales.filter(s => s.date === d).reduce((s, x) => s + (x.amount || 0), 0) }));

  const lowStock   = Object.values(inventory).filter(i => i.qty <= i.reorder);
  const topItems   = groupItemCount(mSales).slice(0, 5);
  const catBreak   = groupSalesBy(todaySales, "cat");
  const dayClosed  = Object.values(daySummaries).find(s => s.date === todayStr);

  const margin     = mRev > 0 ? Math.round((profit / mRev) * 100) : 0;

  return (
    <div>
      {/* KPI row */}
      <div className="g4 mb-16">
        <KPI value={fmt(todayRev)}  label="Today's revenue"  color="var(--accent)" />
        <KPI value={fmt(mRev)}      label="Month revenue"    color="var(--success)" />
        <KPI value={fmt(profit)}    label="Month profit"     color={profit >= 0 ? "var(--success)" : "var(--danger)"} delta={delta} />
        <KPI value={`${margin}%`}   label="Profit margin"    color={margin >= 0 ? "var(--success)" : "var(--danger)"} />
      </div>

      <div className="g2 mb-12">
        {/* Revenue chart */}
        <div className="card">
          <SecHd title="Revenue — last 7 days" />
          <BarChart7 data={d7r} todayKey={todayStr} />
        </div>

        {/* Cash register */}
        <div className="card">
          <SecHd title="Today's cash register">
            {dayClosed
              ? <Badge type="green">Day closed</Badge>
              : <span className="text-xs text-muted">Open</span>}
          </SecHd>
          <div className="g2 mb-12">
            <div className="card-sm"><div className="kpi-val">{fmt(cashToday)}</div><div className="kpi-lbl">Cash</div></div>
            <div className="card-sm"><div className="kpi-val">{fmt(onlToday)}</div><div className="kpi-lbl">Online / UPI</div></div>
          </div>
          <div style={{ padding: "10px 12px", background: "var(--bg-raised)", borderRadius: "var(--radius)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span className="text-sm text-muted">Total collected</span>
            <b style={{ fontSize: 16, color: "var(--accent)" }}>{fmt(cashToday + onlToday)}</b>
          </div>
        </div>
      </div>

      <div className="g2 mb-12">
        {/* Top items */}
        <div className="card">
          <SecHd title={`Top items this month`} />
          {topItems.length === 0
            ? <Empty icon="📊" message="No sales recorded this month yet" />
            : topItems.map(([name, qty], i) => (
              <div key={name} style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 0", borderBottom: "1px solid var(--border)" }}>
                <span className="text-xs text-muted" style={{ width: 18 }}>#{i + 1}</span>
                <span style={{ flex: 1, fontSize: 13 }}>{name}</span>
                <Badge type="green">{qty} sold</Badge>
              </div>
            ))
          }
        </div>

        {/* Low stock */}
        <div className="card">
          <SecHd title={`Low stock alerts`}>
            {lowStock.length > 0 && <Badge type="red">{lowStock.length}</Badge>}
          </SecHd>
          {lowStock.length === 0
            ? <Empty icon="✅" message="All stock levels OK" />
            : lowStock.slice(0, 6).map(i => (
              <div key={i.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 0", borderBottom: "1px solid var(--border)" }}>
                <span style={{ fontSize: 13 }}>{i.name}</span>
                <Badge type={i.qty === 0 ? "red" : "amber"}>{i.qty} {i.unit}</Badge>
              </div>
            ))
          }
        </div>
      </div>

      {/* Today's orders */}
      <div className="card">
        <SecHd title={`Today's orders (${todaySales.length})`}>
          <span className="text-sm text-muted">{fmt(todayRev)} total</span>
        </SecHd>
        {todaySales.length === 0
          ? <Empty icon="🍽️" message="No orders recorded today" sub="Go to Sales / POS to add orders" />
          : (
            <div className="tbl-wrap">
              <table>
                <thead><tr><th>Item</th><th>Size</th><th>Qty</th><th>Amount</th><th>Category</th><th>Time</th></tr></thead>
                <tbody>
                  {[...todaySales].reverse().slice(0, 10).map((s, i) => (
                    <tr key={i}>
                      <td>{s.item}</td>
                      <td><Badge type="gray">{s.size || "—"}</Badge></td>
                      <td>{s.qty || 1}</td>
                      <td style={{ fontWeight: 600, color: "var(--accent)" }}>{fmt(s.amount)}</td>
                      <td><Badge type="blue">{s.cat}</Badge></td>
                      <td className="text-muted">{(s.time || "").slice(11, 16)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        }
      </div>
    </div>
  );
}
