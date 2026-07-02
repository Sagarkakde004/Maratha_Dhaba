import { useState, useMemo } from "react";
import { useApp } from "../AppContext";
import { MENU_ITEMS, MENU_CATEGORIES } from "../data/menu";
import { Modal, SecHd, Badge, Field, Empty, Tabs } from "../components/UI";
import { fmt, today } from "../utils/helpers";

function SaleModal({ onClose }) {
  const { dbPush, toast } = useApp();
  const [item, setItem]   = useState("");
  const [size, setSize]   = useState("full");
  const [qty, setQty]     = useState(1);
  const [price, setPrice] = useState("");
  const [date, setDate]   = useState(today());
  const [note, setNote]   = useState("");
  const [saving, setSaving] = useState(false);

  const menu = MENU_ITEMS.find(m => m.id === item);

  const handleItemChange = (id) => {
    setItem(id);
    const m = MENU_ITEMS.find(x => x.id === id);
    if (m) setPrice(size === "half" && m.half ? m.half : m.full);
  };
  const handleSizeChange = (s) => {
    setSize(s);
    if (menu) setPrice(s === "half" && menu.half ? menu.half : menu.full);
  };
  const total = parseFloat(price) * qty || 0;

  const save = async () => {
    if (!menu || !price) { toast("Select item and confirm price", "error"); return; }
    setSaving(true);
    await dbPush("sales", {
      item: menu.name, size, qty: parseInt(qty), amount: total,
      price: parseFloat(price), cat: menu.cat, note, date, time: new Date().toISOString()
    });
    toast(`${menu.name} — ${fmt(total)} recorded`, "success");
    setSaving(false);
    onClose();
  };

  return (
    <Modal title="Record sale" onClose={onClose}>
      <Field label="Menu item">
        <select className="field-input" value={item} onChange={e => handleItemChange(e.target.value)}>
          <option value="">— select item —</option>
          {MENU_CATEGORIES.map(cat => (
            <optgroup key={cat.id} label={`${cat.emoji} ${cat.label}`}>
              {MENU_ITEMS.filter(m => m.cat === cat.id).map(m => (
                <option key={m.id} value={m.id}>{m.name} — Full ₹{m.full}{m.half ? ` / Half ₹${m.half}` : ""}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </Field>
      <div className="fr3">
        <Field label="Size">
          <select className="field-input" value={size} onChange={e => handleSizeChange(e.target.value)}>
            <option value="full">Full</option>
            {menu?.half && <option value="half">Half</option>}
          </select>
        </Field>
        <Field label="Qty">
          <input className="field-input" type="number" min={1} value={qty} onChange={e => { setQty(e.target.value); }} />
        </Field>
        <Field label="Unit price (₹)">
          <input className="field-input" type="number" value={price} onChange={e => setPrice(e.target.value)} />
        </Field>
      </div>
      <div className="fr2">
        <Field label="Date">
          <input className="field-input" type="date" value={date} onChange={e => setDate(e.target.value)} />
        </Field>
        <Field label="Notes (table / customer)">
          <input className="field-input" value={note} onChange={e => setNote(e.target.value)} placeholder="Table 3, takeaway…" />
        </Field>
      </div>
      <div style={{ padding: "10px 14px", background: "var(--bg-raised)", borderRadius: "var(--radius)", marginBottom: 14, display: "flex", justifyContent: "space-between" }}>
        <span className="text-sm text-muted">Total</span>
        <b style={{ fontSize: 18, color: "var(--accent)" }}>{fmt(total)}</b>
      </div>
      <div className="modal-footer">
        <button className="btn" onClick={onClose}>Cancel</button>
        <button className="btn btn-accent" onClick={save} disabled={saving}>{saving ? "Saving…" : "Save sale"}</button>
      </div>
    </Modal>
  );
}

export default function POS() {
  const { data, dbDel, toast } = useApp();
  const [modal, setModal]     = useState(false);
  const [filterDate, setDate] = useState(today());
  const [search, setSearch]   = useState("");
  const [tab, setTab]         = useState("today");

  const allSales = useMemo(() => Object.entries(data.sales).map(([id, s]) => ({ id, ...s })), [data.sales]);

  const filtered = useMemo(() => {
    const base = tab === "today" ? allSales.filter(s => s.date === filterDate) : allSales.filter(s => (s.date || "").startsWith(filterDate.slice(0, 7)));
    const q    = search.trim().toLowerCase();
    return q ? base.filter(s => s.item?.toLowerCase().includes(q) || s.cat?.includes(q) || s.note?.includes(q)) : base;
  }, [allSales, filterDate, search, tab]);

  const rev    = filtered.reduce((s, x) => s + (x.amount || 0), 0);
  const catMap = {};
  filtered.forEach(s => { catMap[s.cat || "other"] = (catMap[s.cat || "other"] || 0) + (s.amount || 0); });

  const del = async (id) => {
    if (!window.confirm("Delete this sale record?")) return;
    await dbDel(`sales/${id}`);
    toast("Sale deleted", "info");
  };

  return (
    <div>
      {modal && <SaleModal onClose={() => setModal(false)} />}

      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14 }}>
        <button className="btn btn-accent" onClick={() => setModal(true)}>+ Record sale</button>
      </div>

      <div className="g4 mb-12">
        <div className="card-sm"><div className="kpi-val text-accent">{fmt(rev)}</div><div className="kpi-lbl">Period revenue</div></div>
        <div className="card-sm"><div className="kpi-val">{filtered.length}</div><div className="kpi-lbl">Orders</div></div>
        <div className="card-sm"><div className="kpi-val">{filtered.length > 0 ? fmt(Math.round(rev / filtered.length)) : "₹0"}</div><div className="kpi-lbl">Avg order</div></div>
        <div className="card-sm"><div className="kpi-val">{filtered.filter(s => s.cat === "nonveg" || s.cat === "plate" || s.cat === "special" || s.cat === "handi").length}</div><div className="kpi-lbl">Non-veg orders</div></div>
      </div>

      <div className="g2 mb-12">
        <div className="card">
          <SecHd title="Category breakdown" />
          {Object.entries(catMap).length === 0
            ? <Empty icon="📊" message="No sales in period" />
            : Object.entries(catMap).sort((a, b) => b[1] - a[1]).map(([cat, amt]) => (
              <div key={cat} className="hbar-row">
                <span className="hbar-lbl">{cat}</span>
                <div className="hbar-track"><div className="hbar-fill" style={{ width: `${Math.round(amt / rev * 100)}%`, background: "var(--accent)" }} /></div>
                <span className="hbar-val">{fmt(amt)}</span>
              </div>
            ))
          }
        </div>
        <div className="card">
          <SecHd title="Filter" />
          <Tabs tabs={[{ id: "today", label: "By day" }, { id: "month", label: "By month" }]} active={tab} onChange={setTab} />
          {tab === "today"
            ? <Field label="Date"><input className="field-input" type="date" value={filterDate} onChange={e => setDate(e.target.value)} /></Field>
            : <Field label="Month"><input className="field-input" type="month" value={filterDate.slice(0, 7)} onChange={e => setDate(e.target.value + "-01")} /></Field>
          }
          <Field label="Search">
            <input className="field-input" placeholder="Item name, category, notes…" value={search} onChange={e => setSearch(e.target.value)} />
          </Field>
        </div>
      </div>

      <div className="card">
        <SecHd title={`Sales log (${filtered.length} records)`} />
        {filtered.length === 0
          ? <Empty icon="🧾" message="No records found" sub="Adjust the date filter or add a sale" />
          : (
            <div className="tbl-wrap">
              <table>
                <thead><tr><th>Item</th><th>Size</th><th>Qty</th><th>Amount</th><th>Category</th><th>Notes</th><th>Date</th><th>Time</th><th></th></tr></thead>
                <tbody>
                  {[...filtered].sort((a, b) => (b.time || "").localeCompare(a.time || "")).map(s => (
                    <tr key={s.id}>
                      <td style={{ fontWeight: 500 }}>{s.item}</td>
                      <td><Badge type="gray">{s.size || "—"}</Badge></td>
                      <td>{s.qty || 1}</td>
                      <td style={{ fontWeight: 600, color: "var(--accent)" }}>{fmt(s.amount)}</td>
                      <td><Badge type="blue">{s.cat}</Badge></td>
                      <td className="text-muted text-sm">{s.note || "—"}</td>
                      <td className="text-muted text-sm">{s.date}</td>
                      <td className="text-muted text-sm">{(s.time || "").slice(11, 16)}</td>
                      <td><button className="btn btn-sm btn-danger" onClick={() => del(s.id)}>✕</button></td>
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
