import { useState, useMemo } from "react";
import { useApp } from "../AppContext";
import { Modal, SecHd, Badge, Field, Empty, ProgBar } from "../components/UI";
import { fmt } from "../utils/helpers";
import { buildWorkbook, downloadXLSX } from "../utils/helpers";

function UpdateStockModal({ item, id, onClose }) {
  const { dbPatch, toast } = useApp();
  const [action, setAction] = useState("set");
  const [qty, setQty]       = useState(item.qty);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    const n = action === "set" ? parseFloat(qty) : action === "add" ? item.qty + parseFloat(qty) : Math.max(0, item.qty - parseFloat(qty));
    await dbPatch(`inventory/${id}`, { qty: n });
    toast(`${item.name} updated to ${n} ${item.unit}`, "success");
    setSaving(false);
    onClose();
  };

  return (
    <Modal title={`Update stock — ${item.name}`} onClose={onClose}>
      <div className="fr2">
        <Field label="Action">
          <select className="field-input" value={action} onChange={e => setAction(e.target.value)}>
            <option value="set">Set exact quantity</option>
            <option value="add">Add received stock</option>
            <option value="sub">Subtract used / waste</option>
          </select>
        </Field>
        <Field label={`Quantity (${item.unit})`}>
          <input className="field-input" type="number" value={qty} min={0} step="0.1" onChange={e => setQty(e.target.value)} />
        </Field>
      </div>
      <div style={{ padding: "8px 12px", background: "var(--bg-raised)", borderRadius: "var(--radius)", fontSize: 12, color: "var(--text-2)", marginBottom: 14 }}>
        Current: {item.qty} {item.unit} → New: {action === "set" ? parseFloat(qty) || 0 : action === "add" ? item.qty + (parseFloat(qty) || 0) : Math.max(0, item.qty - (parseFloat(qty) || 0))} {item.unit}
      </div>
      <div className="modal-footer">
        <button className="btn" onClick={onClose}>Cancel</button>
        <button className="btn btn-accent" onClick={save} disabled={saving}>{saving ? "Saving…" : "Update"}</button>
      </div>
    </Modal>
  );
}

function AddItemModal({ onClose }) {
  const { dbPush, toast } = useApp();
  const [form, setForm] = useState({ name: "", unit: "kg", category: "meat", cost: "", qty: "", reorder: "5" });
  const [saving, setSaving] = useState(false);
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const save = async () => {
    if (!form.name.trim()) { toast("Enter item name", "error"); return; }
    setSaving(true);
    await dbPush("inventory", { ...form, cost: parseFloat(form.cost) || 0, qty: parseFloat(form.qty) || 0, reorder: parseFloat(form.reorder) || 5 });
    toast(`${form.name} added to inventory`, "success");
    setSaving(false);
    onClose();
  };

  return (
    <Modal title="Add inventory item" onClose={onClose}>
      <div className="fr2">
        <Field label="Item name *"><input className="field-input" value={form.name} onChange={e => f("name", e.target.value)} placeholder="e.g. Coriander (kg)" /></Field>
        <Field label="Unit"><input className="field-input" value={form.unit} onChange={e => f("unit", e.target.value)} placeholder="kg, L, pcs" /></Field>
      </div>
      <div className="fr2">
        <Field label="Category">
          <select className="field-input" value={form.category} onChange={e => f("category", e.target.value)}>
            {["meat","dairy","vegetable","grain","spice","oil","fuel","other"].map(c => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Cost per unit (₹)"><input className="field-input" type="number" value={form.cost} onChange={e => f("cost", e.target.value)} placeholder="0" /></Field>
      </div>
      <div className="fr2">
        <Field label="Opening qty"><input className="field-input" type="number" value={form.qty} onChange={e => f("qty", e.target.value)} placeholder="0" /></Field>
        <Field label="Reorder level"><input className="field-input" type="number" value={form.reorder} onChange={e => f("reorder", e.target.value)} /></Field>
      </div>
      <div className="modal-footer">
        <button className="btn" onClick={onClose}>Cancel</button>
        <button className="btn btn-accent" onClick={save} disabled={saving}>{saving ? "Adding…" : "Add item"}</button>
      </div>
    </Modal>
  );
}

export default function Inventory() {
  const { data, dbDel, toast } = useApp();
  const [updateItem, setUpdateItem] = useState(null);
  const [addModal, setAddModal]     = useState(false);
  const [catFilter, setCatFilter]   = useState("");
  const [showLow, setShowLow]       = useState(false);

  const invArr = useMemo(() => Object.entries(data.inventory).map(([id, i]) => ({ id, ...i })), [data.inventory]);
  const cats   = useMemo(() => [...new Set(invArr.map(i => i.category).filter(Boolean))].sort(), [invArr]);

  const filtered = useMemo(() => invArr.filter(i =>
    (!catFilter || i.category === catFilter) &&
    (!showLow   || i.qty <= i.reorder)
  ), [invArr, catFilter, showLow]);

  const lowCount  = invArr.filter(i => i.qty <= i.reorder).length;
  const totalVal  = invArr.reduce((s, i) => s + (i.cost || 0) * (i.qty || 0), 0);

  const exportXLSX = () => {
    const rows = [["Name", "Category", "Unit", "Qty", "Reorder At", "Cost/Unit", "Stock Value", "Status"]];
    invArr.forEach(i => {
      const st = i.qty === 0 ? "Out of stock" : i.qty <= i.reorder ? "Low" : "OK";
      rows.push([i.name, i.category, i.unit, i.qty, i.reorder, i.cost, (i.cost || 0) * (i.qty || 0), st]);
    });
    const wb = buildWorkbook([{ name: "Inventory", rows }]);
    downloadXLSX(wb, "maratha-inventory.xlsx");
  };

  const del = async (id, name) => {
    if (!window.confirm(`Remove ${name} from inventory?`)) return;
    await dbDel(`inventory/${id}`);
    toast(`${name} removed`, "info");
  };

  const statusOf = (i) => i.qty === 0 ? "out" : i.qty <= i.reorder ? "low" : "ok";
  const statusBadge = (i) => {
    const s = statusOf(i);
    return <Badge type={s === "out" ? "red" : s === "low" ? "amber" : "green"}>{s === "out" ? "Out of stock" : s === "low" ? "Low" : "OK"}</Badge>;
  };

  return (
    <div>
      {updateItem && <UpdateStockModal item={updateItem.item} id={updateItem.id} onClose={() => setUpdateItem(null)} />}
      {addModal   && <AddItemModal onClose={() => setAddModal(false)} />}

      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginBottom: 14 }}>
        <button className="btn" onClick={exportXLSX}>⬇ Export Excel</button>
        <button className="btn btn-accent" onClick={() => setAddModal(true)}>+ Add item</button>
      </div>

      <div className="g4 mb-12">
        <div className="card-sm"><div className="kpi-val">{invArr.length}</div><div className="kpi-lbl">Items tracked</div></div>
        <div className="card-sm"><div className="kpi-val text-danger">{lowCount}</div><div className="kpi-lbl">Low / out of stock</div></div>
        <div className="card-sm"><div className="kpi-val text-accent">{fmt(totalVal)}</div><div className="kpi-lbl">Total stock value</div></div>
        <div className="card-sm"><div className="kpi-val text-success">{invArr.length - lowCount}</div><div className="kpi-lbl">Sufficient</div></div>
      </div>

      <div className="card">
        <SecHd title="Inventory">
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <select className="field-input" style={{ width: 130 }} value={catFilter} onChange={e => setCatFilter(e.target.value)}>
              <option value="">All categories</option>
              {cats.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--text-2)", cursor: "pointer" }}>
              <input type="checkbox" checked={showLow} onChange={e => setShowLow(e.target.checked)} />
              Low only
            </label>
          </div>
        </SecHd>
        <div className="tbl-wrap">
          <table>
            <thead>
              <tr><th>Item</th><th>Category</th><th>Stock</th><th>Reorder at</th><th>Cost</th><th>Value</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filtered.length === 0
                ? <tr><td colSpan={8}><Empty icon="📦" message="No items match your filter" /></td></tr>
                : filtered.map(i => (
                  <tr key={i.id}>
                    <td style={{ fontWeight: 500 }}>{i.name}</td>
                    <td><Badge type="gray">{i.category}</Badge></td>
                    <td style={{ minWidth: 110 }}>
                      {i.qty} {i.unit}
                      <ProgBar value={i.qty} max={i.reorder * 2}
                        color={statusOf(i) === "out" ? "var(--danger)" : statusOf(i) === "low" ? "var(--warning)" : "var(--success)"} />
                    </td>
                    <td className="text-muted">{i.reorder} {i.unit}</td>
                    <td>{fmt(i.cost)}</td>
                    <td style={{ fontWeight: 500 }}>{fmt((i.cost || 0) * (i.qty || 0))}</td>
                    <td>{statusBadge(i)}</td>
                    <td style={{ whiteSpace: "nowrap", display: "flex", gap: 6 }}>
                      <button className="btn btn-sm" onClick={() => setUpdateItem({ id: i.id, item: i })}>Update stock</button>
                      <button className="btn btn-sm btn-danger" onClick={() => del(i.id, i.name)}>✕</button>
                    </td>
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
