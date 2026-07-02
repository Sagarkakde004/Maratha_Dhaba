import { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { db, ref, onValue, push, update, remove, set } from "./utils/firebase";
import { INVENTORY_DEFAULTS } from "./data/menu";
import { today } from "./utils/helpers";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [data, setData] = useState({
    inventory: {}, sales: {}, expenses: {},
    staff: {}, payments: {}, suppliers: {}, daySummaries: {}
  });
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState([]);
  const unsubs = useRef([]);

  useEffect(() => {
    const paths = ["inventory","sales","expenses","staff","payments","suppliers","daySummaries"];
    const subs = paths.map(path =>
      onValue(ref(db, `maratha/${path}`), snap => {
        setData(prev => ({ ...prev, [path]: snap.val() || {} }));
        if (path === "inventory") setLoading(false);
      }, () => setLoading(false))
    );
    unsubs.current = subs;
    return () => subs.forEach(u => u());
  }, []);

  // Seed default inventory on first load
  useEffect(() => {
    if (!loading && Object.keys(data.inventory).length === 0) {
      const batch = {};
      INVENTORY_DEFAULTS.forEach(it => { batch[it.id] = { ...it }; });
      set(ref(db, "maratha/inventory"), batch);
    }
  }, [loading, data.inventory]);

  const toast = useCallback((message, type = "info") => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3200);
  }, []);

  const dbPush  = useCallback(async (path, val) => { const r = await push(ref(db, `maratha/${path}`), val); return r.key; }, []);
  const dbSet   = useCallback((path, val) => set(ref(db, `maratha/${path}`), val), []);
  const dbPatch = useCallback((path, val) => update(ref(db, `maratha/${path}`), val), []);
  const dbDel   = useCallback((path) => remove(ref(db, `maratha/${path}`)), []);

  return (
    <AppContext.Provider value={{ data, loading, toast, dbPush, dbSet, dbPatch, dbDel, toasts }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be inside AppProvider");
  return ctx;
};
