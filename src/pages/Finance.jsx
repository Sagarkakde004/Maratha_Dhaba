import { useState, useMemo } from "react";
import { useApp } from "../AppContext";
import { Modal, SecHd, Badge, Field, Empty, KPI } from "../components/UI";
import { fmt, today, monthKey, buildWorkbook, downloadXLSX } from "../utils/helpers";
import { EXPENSE_CATEGORIES } from "../data/menu";

/* ══════════ EXPENSES ══════════ */
function ExpenseModal({ onClose, prefill }) {
  const { dbPush, toast } = useApp();
  const [form, setForm] = useState({ date: today(), amount: "", category: "raw material", desc: "", paidBy: "owner", ...prefill });
  const [saving, setSaving] = useState(false);
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const save = async () => {
    if (!parseFloat(form.amount)) { toast("Enter amount", "error"); return; }
    setSaving(true);
    await dbPush("expenses", { ...form, amount: parseFloat(form.amount), createdAt: new Date().toISOString() });
    toast(`Expense saved — ${fmt(form.amount)}`, "success");
    setSaving(false);
    onClose();
  };

  return (
    <Modal title="Add expense" onClose={onClose}>
      <div className="fr2">
        <Field label="Date"><input className="field-input" type="date" value={form.date} onChange={e => f("date", e.target.value)} /></Field>
        <Field label="Amount (₹)"><input className="field-input" type="number" value={form.amount} onChange={e => f("amount", e.target.value)} placeholder="0" /></Field>
      </div>
      <div className="fr2">
        <Field label="Category">
          <select className="field-input" value={form.category} onChange={e => f("category", e.target.value)}>
            {EXPENSE_CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Paid by"><input className="field-input" value={form.paidBy} onChange={e => f("paidBy", e.target.value)} placeholder="Owner / cash / bank" /></Field>
      </div>
      <Field label="Description"><input className="field-input" value={form.desc} onChange={e => f("desc", e.target.value)} placeholder="e.g. Chicken 5kg from Raju" /></Field>
      <div className="modal-footer">
        <button className="btn" onClick={onClose}>Cancel</button>
        <button className="btn btn-accent" onClick={save} disabled={saving}>{saving ? "Saving…" : "Save expense"}</button>
      </div>
    </Modal>
  );
}

export function Expenses() {
  const { data, dbDel, toast } = useApp();
  const [modal, setModal]  = useState(false);
  const [month, setMonth]  = useState(monthKey());
  const [catF, setCatF]    = useState("");

  const allExp = useMemo(() => Object.entries(data.expenses).map(([id, e]) => ({ id, ...e })), [data.expenses]);
  const mExp   = useMemo(() => allExp.filter(e => (e.date || "").startsWith(month)), [allExp, month]);
  const fExp   = useMemo(() => catF ? mExp.filter(e => e.category === catF) : mExp, [mExp, catF]);

  const total  = mExp.reduce((s, e) => s + (e.amount || 0), 0);
  const catT   = {};
  mExp.forEach(e => { catT[e.category || "other"] = (catT[e.category || "other"] || 0) + (e.amount || 0); });
  const maxC   = Math.max(...Object.values(catT), 1);

  const exportXLSX = () => {
    const rows = [["Date", "Category", "Description", "Amount", "Paid By"]];
    allExp.sort((a, b) => a.date?.localeCompare(b.date || "")).forEach(e => rows.push([e.date, e.category, e.desc, e.amount, e.paidBy]));
    downloadXLSX(buildWorkbook([{ name: "Expenses", rows }]), "maratha-expenses.xlsx");
  };

  const del = async (id) => {
    if (!window.confirm("Delete expense?")) return;
    await dbDel(`expenses/${id}`);
    toast("Deleted", "info");
  };

  return (
    <div>
      {modal && <ExpenseModal onClose={() => setModal(false)} />}
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginBottom: 14 }}>
        <button className="btn" onClick={exportXLSX}>⬇ Export</button>
        <button className="btn btn-accent" onClick={() => setModal(true)}>+ Add expense</button>
      </div>
      <div className="g3 mb-12">
        <KPI value={fmt(total)} label="Total this month" color="var(--danger)" />
        <KPI value={mExp.length} label="Entries" />
        <KPI value={fmt(mExp.length ? Math.round(total / mExp.length) : 0)} label="Average per entry" />
      </div>
      <div className="g2 mb-12">
        <div className="card">
          <SecHd title="Breakdown by category">
            <input type="month" className="field-input" style={{ width: 150 }} value={month} onChange={e => setMonth(e.target.value)} />
          </SecHd>
          {Object.entries(catT).length === 0
            ? <Empty icon="📊" message="No expenses this month" />
            : Object.entries(catT).sort((a, b) => b[1] - a[1]).map(([cat, amt]) => (
              <div key={cat} className="hbar-row">
                <span className="hbar-lbl">{cat}</span>
                <div className="hbar-track"><div className="hbar-fill" style={{ width: `${Math.round(amt / maxC * 100)}%`, background: "var(--warning)" }} /></div>
                <span className="hbar-val">{fmt(amt)}</span>
              </div>
            ))
          }
        </div>
        <div className="card">
          <SecHd title="Quick add" />
          <QuickExpense onSaved={() => {}} />
        </div>
      </div>
      <div className="card">
        <SecHd title={`Expenses — ${month}`}>
          <select className="field-input" style={{ width: 150 }} value={catF} onChange={e => setCatF(e.target.value)}>
            <option value="">All categories</option>
            {EXPENSE_CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </SecHd>
        <div className="tbl-wrap">
          <table>
            <thead><tr><th>Date</th><th>Category</th><th>Description</th><th>Amount</th><th>Paid by</th><th></th></tr></thead>
            <tbody>
              {fExp.length === 0
                ? <tr><td colSpan={6}><Empty icon="💸" message="No expenses for selected filter" /></td></tr>
                : fExp.sort((a, b) => b.date?.localeCompare(a.date || "")).map(e => (
                  <tr key={e.id}>
                    <td className="text-muted text-sm">{e.date}</td>
                    <td><Badge type="amber">{e.category}</Badge></td>
                    <td>{e.desc || "—"}</td>
                    <td style={{ fontWeight: 600, color: "var(--danger)" }}>{fmt(e.amount)}</td>
                    <td className="text-muted text-sm">{e.paidBy || "—"}</td>
                    <td><button className="btn btn-sm btn-danger" onClick={() => del(e.id)}>✕</button></td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function QuickExpense({ onSaved }) {
  const { dbPush, toast } = useApp();
  const [amount, setAmount] = useState("");
  const [cat, setCat]       = useState("raw material");
  const [desc, setDesc]     = useState("");

  const save = async () => {
    if (!parseFloat(amount)) { toast("Enter amount", "error"); return; }
    await dbPush("expenses", { date: today(), amount: parseFloat(amount), category: cat, desc, paidBy: "owner", createdAt: new Date().toISOString() });
    toast(`Expense saved — ${fmt(amount)}`, "success");
    setAmount(""); setDesc(""); onSaved();
  };

  return (
    <div>
      <Field label="Amount (₹)"><input className="field-input" type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0" /></Field>
      <Field label="Category">
        <select className="field-input" value={cat} onChange={e => setCat(e.target.value)}>
          {EXPENSE_CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
      </Field>
      <Field label="Description"><input className="field-input" value={desc} onChange={e => setDesc(e.target.value)} placeholder="What was it for?" /></Field>
      <button className="btn btn-accent btn-full" onClick={save}>Save expense</button>
    </div>
  );
}

/* ══════════ PAYMENTS ══════════ */
function PaymentModal({ onClose }) {
  const { dbPush, toast } = useApp();
  const [form, setForm] = useState({ date: today(), amount: "", type: "cash", note: "" });
  const [saving, setSaving] = useState(false);
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const save = async () => {
    if (!parseFloat(form.amount)) { toast("Enter amount", "error"); return; }
    setSaving(true);
    await dbPush("payments", { ...form, amount: parseFloat(form.amount), time: new Date().toISOString() });
    toast(`${form.type === "cash" ? "Cash" : "Online"} payment — ${fmt(form.amount)}`, "success");
    setSaving(false);
    onClose();
  };

  return (
    <Modal title="Record payment received" onClose={onClose}>
      <div className="fr2">
        <Field label="Date"><input className="field-input" type="date" value={form.date} onChange={e => f("date", e.target.value)} /></Field>
        <Field label="Amount (₹)"><input className="field-input" type="number" value={form.amount} onChange={e => f("amount", e.target.value)} placeholder="0" /></Field>
      </div>
      <Field label="Payment mode">
        <select className="field-input" value={form.type} onChange={e => f("type", e.target.value)}>
          <option value="cash">Cash</option>
          <option value="online">Online (UPI / GPay / Card)</option>
        </select>
      </Field>
      <Field label="Notes"><input className="field-input" value={form.note} onChange={e => f("note", e.target.value)} placeholder="Table no, customer name…" /></Field>
      <div className="modal-footer">
        <button className="btn" onClick={onClose}>Cancel</button>
        <button className="btn btn-accent" onClick={save} disabled={saving}>{saving ? "Saving…" : "Record payment"}</button>
      </div>
    </Modal>
  );
}

export function Payments() {
  const { data, dbDel, toast } = useApp();
  const [modal, setModal] = useState(false);
  const [date, setDate]   = useState(today());

  const allPay = useMemo(() => Object.entries(data.payments).map(([id, p]) => ({ id, ...p })), [data.payments]);
  const dayPay = useMemo(() => allPay.filter(p => p.date === date).sort((a, b) => (b.time || "").localeCompare(a.time || "")), [allPay, date]);
  const mPay   = useMemo(() => allPay.filter(p => (p.date || "").startsWith(monthKey())), [allPay]);

  const cash    = dayPay.filter(p => p.type === "cash").reduce((s, p) => s + (p.amount || 0), 0);
  const online  = dayPay.filter(p => p.type === "online").reduce((s, p) => s + (p.amount || 0), 0);
  const mCash   = mPay.filter(p => p.type === "cash").reduce((s, p) => s + (p.amount || 0), 0);
  const mOnline = mPay.filter(p => p.type === "online").reduce((s, p) => s + (p.amount || 0), 0);

  const del = async (id) => {
    if (!window.confirm("Delete?")) return;
    await dbDel(`payments/${id}`);
    toast("Deleted", "info");
  };

  return (
    <div>
      {modal && <PaymentModal onClose={() => setModal(false)} />}
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14 }}>
        <button className="btn btn-accent" onClick={() => setModal(true)}>+ Record payment</button>
      </div>
      <div className="g4 mb-12">
        <KPI value={fmt(cash)}    label="Cash today"    color="var(--success)" />
        <KPI value={fmt(online)}  label="Online today"  color="var(--info)" />
        <KPI value={fmt(cash + online)} label="Total today" color="var(--accent)" />
        <KPI value={fmt(mCash + mOnline)} label="Month total" />
      </div>
      <div className="g2 mb-12">
        <div className="card">
          <SecHd title="Monthly breakdown" />
          <div style={{ padding: "8px 0" }}>
            {[["Cash (this month)", mCash, "var(--success)"], ["Online / UPI (this month)", mOnline, "var(--info)"]].map(([label, val, color]) => (
              <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--border)" }}>
                <span style={{ fontSize: 13, color: "var(--text-2)" }}>{label}</span>
                <b style={{ color }}>{fmt(val)}</b>
              </div>
            ))}
            <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", fontWeight: 600 }}>
              <span>Total month</span><span style={{ color: "var(--accent)" }}>{fmt(mCash + mOnline)}</span>
            </div>
          </div>
        </div>
        <div className="card">
          <SecHd title="Today summary" />
          <div style={{ textAlign: "center", padding: "14px 0" }}>
            <div style={{ fontSize: 28, fontWeight: 700, color: "var(--accent)" }}>{fmt(cash + online)}</div>
            <div className="text-sm text-muted" style={{ marginTop: 4 }}>Total collected {date}</div>
            <div style={{ display: "flex", justifyContent: "center", gap: 14, marginTop: 14 }}>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 18, fontWeight: 600, color: "var(--success)" }}>{fmt(cash)}</div>
                <div className="text-xs text-muted">Cash</div>
              </div>
              <div style={{ width: 1, background: "var(--border)" }} />
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 18, fontWeight: 600, color: "var(--info)" }}>{fmt(online)}</div>
                <div className="text-xs text-muted">Online</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="card">
        <SecHd title={`Payment log`}>
          <input type="date" className="field-input" style={{ width: 160 }} value={date} onChange={e => setDate(e.target.value)} />
        </SecHd>
        <div className="tbl-wrap">
          <table>
            <thead><tr><th>Time</th><th>Mode</th><th>Amount</th><th>Notes</th><th></th></tr></thead>
            <tbody>
              {dayPay.length === 0
                ? <tr><td colSpan={5}><Empty icon="💰" message={`No payments for ${date}`} /></td></tr>
                : dayPay.map(p => (
                  <tr key={p.id}>
                    <td className="text-muted">{(p.time || "").slice(11, 16)}</td>
                    <td><Badge type={p.type === "cash" ? "green" : "blue"}>{p.type === "cash" ? "Cash" : "Online"}</Badge></td>
                    <td style={{ fontWeight: 600, color: "var(--accent)" }}>{fmt(p.amount)}</td>
                    <td className="text-muted text-sm">{p.note || "—"}</td>
                    <td><button className="btn btn-sm btn-danger" onClick={() => del(p.id)}>✕</button></td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ══════════ SUPPLIERS ══════════ */
function SupplierModal({ onClose }) {
  const { dbPush, toast } = useApp();
  const [form, setForm] = useState({ name: "", phone: "", category: "meat", items: "", note: "", outstanding: 0 });
  const [saving, setSaving] = useState(false);
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const save = async () => {
    if (!form.name.trim()) { toast("Enter supplier name", "error"); return; }
    setSaving(true);
    await dbPush("suppliers", { ...form, outstanding: 0, lastOrder: "—" });
    toast(`${form.name} added`, "success");
    setSaving(false);
    onClose();
  };

  return (
    <Modal title="Add supplier" onClose={onClose}>
      <div className="fr2">
        <Field label="Supplier name *"><input className="field-input" value={form.name} onChange={e => f("name", e.target.value)} placeholder="e.g. Raju Butcher" /></Field>
        <Field label="Phone"><input className="field-input" value={form.phone} onChange={e => f("phone", e.target.value)} placeholder="10-digit" /></Field>
      </div>
      <div className="fr2">
        <Field label="Category">
          <select className="field-input" value={form.category} onChange={e => f("category", e.target.value)}>
            {["meat","vegetable","dairy","grain","oil","other"].map(c => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Items supplied"><input className="field-input" value={form.items} onChange={e => f("items", e.target.value)} placeholder="Chicken, Mutton…" /></Field>
      </div>
      <Field label="Note (address, timing)"><input className="field-input" value={form.note} onChange={e => f("note", e.target.value)} /></Field>
      <div className="modal-footer">
        <button className="btn" onClick={onClose}>Cancel</button>
        <button className="btn btn-accent" onClick={save} disabled={saving}>{saving ? "Adding…" : "Add supplier"}</button>
      </div>
    </Modal>
  );
}

function SupOrderModal({ sup, id, onClose }) {
  const { dbPatch, dbPush, toast } = useApp();
  const [item, setItem]   = useState("");
  const [amount, setAmt]  = useState("");
  const [paid, setPaid]   = useState("");
  const [date, setDate]   = useState(today());
  const [saving, setSaving] = useState(false);

  const save = async () => {
    const a = parseFloat(amount) || 0;
    const p = parseFloat(paid) || 0;
    if (!a) { toast("Enter amount", "error"); return; }
    setSaving(true);
    const newOut = Math.max(0, (sup.outstanding || 0) + (a - p));
    await dbPatch(`suppliers/${id}`, { outstanding: newOut, lastOrder: date });
    if (p > 0) await dbPush("expenses", { date, amount: p, category: "raw material", desc: `${sup.name} — ${item}`, paidBy: "owner", createdAt: new Date().toISOString() });
    toast(`Order from ${sup.name} recorded`, "success");
    setSaving(false);
    onClose();
  };

  return (
    <Modal title={`Order from ${sup.name}`} onClose={onClose}>
      <div className="fr2">
        <Field label="Item & quantity"><input className="field-input" value={item} onChange={e => setItem(e.target.value)} placeholder="e.g. Chicken 5 kg" /></Field>
        <Field label="Total amount (₹)"><input className="field-input" type="number" value={amount} onChange={e => setAmt(e.target.value)} placeholder="0" /></Field>
      </div>
      <div className="fr2">
        <Field label="Paid now (₹)"><input className="field-input" type="number" value={paid} onChange={e => setPaid(e.target.value)} placeholder="0" /></Field>
        <Field label="Date"><input className="field-input" type="date" value={date} onChange={e => setDate(e.target.value)} /></Field>
      </div>
      {(parseFloat(amount) - parseFloat(paid)) > 0 && (
        <div className="alert alert-warn">Outstanding will increase by {fmt(parseFloat(amount) - parseFloat(paid))}</div>
      )}
      <div className="modal-footer">
        <button className="btn" onClick={onClose}>Cancel</button>
        <button className="btn btn-accent" onClick={save} disabled={saving}>{saving ? "Saving…" : "Record order"}</button>
      </div>
    </Modal>
  );
}

function PayDuesModal({ sup, id, onClose }) {
  const { dbPatch, dbPush, toast } = useApp();
  const [amount, setAmt] = useState(sup.outstanding || 0);
  const [date, setDate]  = useState(today());
  const [saving, setSaving] = useState(false);

  const save = async () => {
    const a = parseFloat(amount) || 0;
    if (!a) { toast("Enter amount", "error"); return; }
    setSaving(true);
    const newOut = Math.max(0, (sup.outstanding || 0) - a);
    await dbPatch(`suppliers/${id}`, { outstanding: newOut });
    await dbPush("expenses", { date, amount: a, category: "raw material", desc: `Payment to ${sup.name}`, paidBy: "owner", createdAt: new Date().toISOString() });
    toast(`Payment to ${sup.name} recorded`, "success");
    setSaving(false);
    onClose();
  };

  return (
    <Modal title={`Pay dues — ${sup.name}`} onClose={onClose}>
      <div className="alert alert-warn mb-12">Outstanding: {fmt(sup.outstanding || 0)}</div>
      <div className="fr2">
        <Field label="Amount paying (₹)"><input className="field-input" type="number" value={amount} onChange={e => setAmt(e.target.value)} /></Field>
        <Field label="Date"><input className="field-input" type="date" value={date} onChange={e => setDate(e.target.value)} /></Field>
      </div>
      <div className="modal-footer">
        <button className="btn" onClick={onClose}>Cancel</button>
        <button className="btn btn-accent" onClick={save} disabled={saving}>{saving ? "Saving…" : "Pay dues"}</button>
      </div>
    </Modal>
  );
}

export function Suppliers() {
  const { data, dbDel, toast } = useApp();
  const [addModal, setAddModal]   = useState(false);
  const [orderModal, setOrder]    = useState(null);
  const [payModal, setPay]        = useState(null);

  const sups = useMemo(() => Object.entries(data.suppliers).map(([id, s]) => ({ id, ...s })), [data.suppliers]);
  const totalOut = sups.reduce((s, x) => s + (x.outstanding || 0), 0);

  const del = async (id, name) => {
    if (!window.confirm(`Remove ${name}?`)) return;
    await dbDel(`suppliers/${id}`);
    toast("Removed", "info");
  };

  return (
    <div>
      {addModal            && <SupplierModal onClose={() => setAddModal(false)} />}
      {orderModal          && <SupOrderModal sup={orderModal.sup} id={orderModal.id} onClose={() => setOrder(null)} />}
      {payModal            && <PayDuesModal  sup={payModal.sup}   id={payModal.id}   onClose={() => setPay(null)}   />}

      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14 }}>
        <button className="btn btn-accent" onClick={() => setAddModal(true)}>+ Add supplier</button>
      </div>
      <div className="g3 mb-12">
        <KPI value={sups.length}              label="Total suppliers" />
        <KPI value={sups.filter(s => s.category === "meat").length} label="Meat suppliers" />
        <KPI value={fmt(totalOut)}            label="Total outstanding" color={totalOut > 0 ? "var(--danger)" : "var(--success)"} />
      </div>
      <div className="card">
        <SecHd title="Supplier ledger" />
        {sups.length === 0
          ? <Empty icon="🚚" message="No suppliers added yet" sub="Add your chicken, mutton, vegetable suppliers to track dues" />
          : (
            <div className="tbl-wrap">
              <table>
                <thead><tr><th>Name</th><th>Category</th><th>Phone</th><th>Items</th><th>Outstanding</th><th>Last order</th><th>Actions</th></tr></thead>
                <tbody>
                  {sups.map(s => (
                    <tr key={s.id}>
                      <td>
                        <div style={{ fontWeight: 500 }}>{s.name}</div>
                        {s.note && <div className="text-xs text-muted">{s.note}</div>}
                      </td>
                      <td><Badge type="gray">{s.category}</Badge></td>
                      <td className="text-muted text-sm">{s.phone || "—"}</td>
                      <td className="text-muted text-sm">{s.items || "—"}</td>
                      <td>
                        <span style={{ fontWeight: 600, color: (s.outstanding || 0) > 0 ? "var(--danger)" : "var(--success)" }}>
                          {fmt(s.outstanding || 0)}
                        </span>
                      </td>
                      <td className="text-muted text-sm">{s.lastOrder || "—"}</td>
                      <td style={{ whiteSpace: "nowrap", display: "flex", gap: 5 }}>
                        <button className="btn btn-sm" onClick={() => setOrder({ sup: s, id: s.id })}>Order</button>
                        {(s.outstanding || 0) > 0 && <button className="btn btn-sm btn-warn" onClick={() => setPay({ sup: s, id: s.id })}>Pay dues</button>}
                        <button className="btn btn-sm btn-danger" onClick={() => del(s.id, s.name)}>✕</button>
                      </td>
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
