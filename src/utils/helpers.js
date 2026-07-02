export const fmt = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
export const today = () => new Date().toISOString().slice(0, 10);
export const monthKey = () => new Date().toISOString().slice(0, 7);
export const fmtDate = (iso) =>
  !iso ? "—" : new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
export const fmtTime = (iso) => (iso || "").slice(11, 16);

export const prevMonth = () => {
  const d = new Date();
  d.setMonth(d.getMonth() - 1);
  return d.toISOString().slice(0, 7);
};

export const last7Days = () =>
  Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 6 + i);
    return d.toISOString().slice(0, 10);
  });

export const weekdayShort = (dateStr) =>
  ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date(dateStr).getDay()];

export const pct = (value, max) =>
  max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;

export const getMonthLabel = (ym) => {
  const [y, m] = ym.split("-");
  return new Date(+y, +m - 1, 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" });
};

export const slugify = (str) => str.toLowerCase().replace(/\s+/g, "-");

// Summarise sales by key
export const groupSalesBy = (sales, key) => {
  const map = {};
  sales.forEach((s) => {
    const k = s[key] || "other";
    map[k] = (map[k] || 0) + (s.amount || 0);
  });
  return Object.entries(map).sort((a, b) => b[1] - a[1]);
};

export const groupItemCount = (sales) => {
  const map = {};
  sales.forEach((s) => {
    map[s.item || "?"] = (map[s.item || "?"] || 0) + (s.qty || 1);
  });
  return Object.entries(map).sort((a, b) => b[1] - a[1]);
};

export const downloadXLSX = (wb, filename) => {
  // XLSX is loaded via CDN in index.html — dynamic import fallback
  if (typeof window.XLSX !== "undefined") {
    window.XLSX.writeFile(wb, filename);
  }
};

export const buildWorkbook = (sheets) => {
  const XLSX = window.XLSX;
  const wb = XLSX.utils.book_new();
  sheets.forEach(({ name, rows }) => {
    const ws = XLSX.utils.aoa_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, name);
  });
  return wb;
};
