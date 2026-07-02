import { useState, useMemo } from "react";
import { useApp } from "../AppContext";
import { Modal, SecHd, Badge, Field, Empty, KPI } from "../components/UI";
import { fmt, today, monthKey, buildWorkbook, downloadXLSX } from "../utils/helpers";
import { STAFF_ROLES } from "../data/menu";

function StaffModal({ existing, id, onClose }) {
  const { dbPush, dbPatch, toast } = useApp();
  const [form, setForm] = useState(existing || { name: "", role: "Cook Helper", phone: "", salary: "", joinDate: today() });
  const [saving, setSaving] = useState(false);
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const save = async () => {
    if (!form.name.trim()) { toast("Enter name", "error"); return; }
    setSaving(true);
    const data = { ...form, salary: parseFloat(form.salary) || 0 };
    if (id) await dbPatch(`staff/${id}`, data);
    else     await dbPush("staff", data);
    toast(`${form.name} ${id ? "updated" : "added"}`, "success");
    setSaving(false);
    onClose();
  };

  return (
    <Modal title={id ? `Edit — ${existing?.name}` : "Add staff member"} onClose={onClose}>
      <div className="fr2">
        <Field label="Full name *"><input className="field-input" value={form.name} onChange={e => f("name", e.target.value)} placeholder="e.g. Raju Gawande" /></Field>
        <Field label="Role">
          <select className="field-input" value={form.role} onChange={e => f("role", e.target.value)}>
            {STAFF_ROLES.map(r => <option key={r}>{r}</option>)}
          </select>
        </Field>
      </div>
      <div className="fr2">
        <Field label="Phone"><input className="field-input" value={form.phone} onChange={e => f("phone", e.target.value)} placeholder="10-digit" /></Field>
        <Field label="Monthly salary (₹)"><input className="field-input" type="number" value={form.salary} onChange={e => f("salary", e.target.value)} placeholder="0" /></Field>
      </div>
      <Field label="Join date"><input className="field-input" type="date" value={form.joinDate} onChange={e => f("joinDate", e.target.value)} /></Field>
      <div className="modal-footer">
        <button className="btn" onClick={onClose}>Cancel</button>
        <button className="btn btn-accent" onClick={save} disabled={saving}>{saving ? "Saving…" : id ? "Update" : "Add staff"}</button>
      </div>
    </Modal>
  );
}

function AdvanceModal({ staff, id, onClose }) {
  const { dbPush, toast } = useApp();
  const [amount, setAmt] = useState("");
  const [date, setDate]  = useState(today());
  const [note, setNote]  = useState(`Salary advance — ${staff.name}`);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    const a = parseFloat(amount);
    if (!a) { toast("Enter amount", "error"); return; }
    setSaving(true);
    await dbPush("expenses", { date, amount: a, category: "salary", desc: note, paidBy: "owner", createdAt: new Date().toISOString() });
    toast(`Advance of ${fmt(a)} recorded for ${staff.name}`, "success");
    setSaving(false);
    onClose();
  };

  return (
    <Modal title={`Advance — ${staff.name}`} onClose={onClose}>
      <div className="fr2">
        <Field label="Date"><input className="field-input" type="date" value={date} onChange={e => setDate(e.target.value)} /></Field>
        <Field label="Amount (₹)"><input className="field-input" type="number" value={amount} onChange={e => setAmt(e.target.value)} placeholder="0" autoFocus /></Field>
      </div>
      <Field label="Note"><input className="field-input" value={note} onChange={e => setNote(e.target.value)} /></Field>
      <div className="modal-footer">
        <button className="btn" onClick={onClose}>Cancel</button>
        <button className="btn btn-accent" onClick={save} disabled={saving}>{saving ? "Saving…" : "Record advance"}</button>
      </div>
    </Modal>
  );
}

function PaySalaryModal({ staff, id, net, month, onClose }) {
  const { dbPush, toast } = useApp();
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!window.confirm(`Pay full salary of ${fmt(net)} to ${staff.name} for ${month}?`)) return;
    setSaving(true);
    await dbPush("expenses", { date: today(), amount: net, category: "salary", desc: `Salary paid — ${staff.name} (${month})`, paidBy: "owner", createdAt: new Date().toISOString() });
    toast(`Salary ${fmt(net)} paid to ${staff.name}`, "success");
    setSaving(false);
    onClose();
  };

  return (
    <Modal title={`Pay salary — ${staff.name}`} onClose={onClose}>
      <div className="g2 mb-12">
        <div className="card-sm"><div className="kpi-val">{fmt(staff.salary)}</div><div className="kpi-lbl">Monthly salary</div></div>
        <div className="card-sm"><div className="kpi-val text-success">{fmt(net)}</div><div className="kpi-lbl">Net payable ({month})</div></div>
      </div>
      <p style={{ fontSize: 13, color: "var(--text-2)", marginBottom: 16, lineHeight: 1.6 }}>
        This will record a salary expense of <b>{fmt(net)}</b> for <b>{staff.name}</b> in the current month ({month}).
      </p>
      <div className="modal-footer">
        <button className="btn" onClick={onClose}>Cancel</button>
        <button className="btn btn-accent" onClick={save} disabled={saving}>{saving ? "Processing…" : `Pay ${fmt(net)}`}</button>
      </div>
    </Modal>
  );
}

export default function Payroll() {
  const { data, dbDel, toast } = useApp();
  const [addModal, setAddModal]   = useState(false);
  const [editModal, setEditModal] = useState(null);
  const [advModal, setAdvModal]   = useState(null);
  const [payModal, setPayModal]   = useState(null);
  const [month, setMonth]         = useState(monthKey());

  const staffArr  = useMemo(() => Object.entries(data.staff).map(([id, s]) => ({ id, ...s })), [data.staff]);
  const allExp    = useMemo(() => Object.values(data.expenses), [data.expenses]);
  const totalPayroll = staffArr.reduce((s, st) => s + (st.salary || 0), 0);

  const getAdvances = (name) =>
    allExp.filter(e => e.category === "salary" && (e.desc || "").includes(name) && (e.date || "").startsWith(month))
          .reduce((s, e) => s + (e.amount || 0), 0);

  const exportPayroll = () => {
    const rows = [["Name", "Role", "Phone", "Monthly Salary", "Advances", "Net Pay", "Join Date"]];
    staffArr.forEach(st => {
      const adv = getAdvances(st.name);
      rows.push([st.name, st.role, st.phone, st.salary, adv, (st.salary || 0) - adv, st.joinDate]);
    });
    downloadXLSX(buildWorkbook([{ name: "Payroll", rows }]), `maratha-payroll-${month}.xlsx`);
  };

  const del = async (id, name) => {
    if (!window.confirm(`Remove ${name} from staff?`)) return;
    await dbDel(`staff/${id}`);
    toast(`${name} removed`, "info");
  };

  return (
    <div>
      {addModal           && <StaffModal onClose={() => setAddModal(false)} />}
      {editModal          && <StaffModal existing={editModal.st} id={editModal.id} onClose={() => setEditModal(null)} />}
      {advModal           && <AdvanceModal staff={advModal.st} id={advModal.id} onClose={() => setAdvModal(null)} />}
      {payModal           && <PaySalaryModal staff={payModal.st} id={payModal.id} net={payModal.net} month={month} onClose={() => setPayModal(null)} />}

      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginBottom: 14 }}>
        <button className="btn" onClick={exportPayroll}>⬇ Export payslips</button>
        <button className="btn btn-accent" onClick={() => setAddModal(true)}>+ Add staff</button>
      </div>

      <div className="g4 mb-12">
        <KPI value={staffArr.length}                            label="Staff members" />
        <KPI value={fmt(totalPayroll)}                          label="Monthly payroll"  color="var(--danger)" />
        <KPI value={fmt(Math.round(totalPayroll * 12))}         label="Annual payroll" />
        <KPI value={fmt(Math.round(totalPayroll / 26))}         label="Avg daily cost" />
      </div>

      <div className="card">
        <SecHd title="Staff & payroll">
          <input type="month" className="field-input" style={{ width: 160 }} value={month} onChange={e => setMonth(e.target.value)} />
        </SecHd>

        {staffArr.length === 0
          ? <Empty icon="👥" message="No staff added yet" sub="Add your cooks, helpers, and waiters to track payroll" />
          : (
            <div className="tbl-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th><th>Role</th><th>Phone</th>
                    <th>Monthly salary</th><th>Daily wage</th>
                    <th>Advances ({month})</th><th>Net payable</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {staffArr.map(st => {
                    const adv = getAdvances(st.name);
                    const net = (st.salary || 0) - adv;
                    return (
                      <tr key={st.id}>
                        <td>
                          <div style={{ fontWeight: 600 }}>{st.name}</div>
                          <div className="text-xs text-muted">Joined {st.joinDate || "—"}</div>
                        </td>
                        <td><Badge type="blue">{st.role}</Badge></td>
                        <td className="text-muted text-sm">{st.phone || "—"}</td>
                        <td style={{ fontWeight: 500 }}>{fmt(st.salary)}</td>
                        <td className="text-muted">{fmt(Math.round((st.salary || 0) / 26))}</td>
                        <td>
                          <span style={{ color: adv > 0 ? "var(--danger)" : "var(--text-3)", fontWeight: adv > 0 ? 600 : 400 }}>
                            {fmt(adv)}
                          </span>
                        </td>
                        <td>
                          <span style={{ fontWeight: 700, color: net > 0 ? "var(--success)" : "var(--text-3)" }}>
                            {fmt(net)}
                          </span>
                        </td>
                        <td style={{ whiteSpace: "nowrap" }}>
                          <div style={{ display: "flex", gap: 5 }}>
                            <button className="btn btn-sm" onClick={() => setAdvModal({ st, id: st.id })}>Advance</button>
                            <button className="btn btn-sm btn-success" onClick={() => setPayModal({ st, id: st.id, net })}>Pay</button>
                            <button className="btn btn-sm" onClick={() => setEditModal({ st, id: st.id })}>✏</button>
                            <button className="btn btn-sm btn-danger" onClick={() => del(st.id, st.name)}>✕</button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        }
      </div>

      {/* Salary advances log */}
      <div className="card mt-12">
        <SecHd title={`Salary advances & payments — ${month}`} />
        {(() => {
          const salaryExps = allExp.filter(e => e.category === "salary" && (e.date || "").startsWith(month));
          return salaryExps.length === 0
            ? <Empty icon="📝" message="No salary payments recorded this month" />
            : (
              <div className="tbl-wrap">
                <table>
                  <thead><tr><th>Date</th><th>Staff</th><th>Description</th><th>Amount</th></tr></thead>
                  <tbody>
                    {salaryExps.sort((a, b) => b.date?.localeCompare(a.date || "")).map((e, i) => (
                      <tr key={i}>
                        <td className="text-muted text-sm">{e.date}</td>
                        <td style={{ fontWeight: 500 }}>{staffArr.find(s => (e.desc || "").includes(s.name))?.name || "—"}</td>
                        <td className="text-muted">{e.desc}</td>
                        <td style={{ fontWeight: 600, color: "var(--danger)" }}>{fmt(e.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
        })()}
      </div>
    </div>
  );
}
