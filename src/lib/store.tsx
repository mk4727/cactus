import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { defaultProducts, defaultFaqs, defaultCareTips, type Product, type Faq, type CareTip } from "./products";

interface StoreCtx {
  products: Product[];
  faqs: Faq[];
  careTips: CareTip[];
  getProduct: (id: string) => Product | undefined;
  saveProduct: (p: Product) => void;
  deleteProduct: (id: string) => void;
  saveFaq: (f: Faq) => void;
  deleteFaq: (id: string) => void;
  saveCareTip: (t: CareTip) => void;
  deleteCareTip: (id: string) => void;
  resetAll: () => void;
}

const Ctx = createContext<StoreCtx | null>(null);
const PKEY = "cw_products_v1";
const FKEY = "cw_faqs_v1";
const CKEY = "cw_caretips_v1";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(defaultProducts);
  const [faqs, setFaqs] = useState<Faq[]>(defaultFaqs);
  const [careTips, setCareTips] = useState<CareTip[]>(defaultCareTips);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const p = localStorage.getItem(PKEY);
      const f = localStorage.getItem(FKEY);
      const c = localStorage.getItem(CKEY);
      if (p) setProducts(JSON.parse(p));
      if (f) setFaqs(JSON.parse(f));
      if (c) setCareTips(JSON.parse(c));
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => { if (hydrated) try { localStorage.setItem(PKEY, JSON.stringify(products)); } catch {} }, [products, hydrated]);
  useEffect(() => { if (hydrated) try { localStorage.setItem(FKEY, JSON.stringify(faqs)); } catch {} }, [faqs, hydrated]);
  useEffect(() => { if (hydrated) try { localStorage.setItem(CKEY, JSON.stringify(careTips)); } catch {} }, [careTips, hydrated]);

  const getProduct = (id: string) => products.find((p) => p.id === id);
  const saveProduct = (p: Product) =>
    setProducts((prev) => prev.some((x) => x.id === p.id) ? prev.map((x) => x.id === p.id ? p : x) : [p, ...prev]);
  const deleteProduct = (id: string) => setProducts((prev) => prev.filter((p) => p.id !== id));
  const saveFaq = (f: Faq) =>
    setFaqs((prev) => prev.some((x) => x.id === f.id) ? prev.map((x) => x.id === f.id ? f : x) : [...prev, f]);
  const deleteFaq = (id: string) => setFaqs((prev) => prev.filter((f) => f.id !== id));
  const saveCareTip = (t: CareTip) =>
    setCareTips((prev) => prev.some((x) => x.id === t.id) ? prev.map((x) => x.id === t.id ? t : x) : [...prev, t]);
  const deleteCareTip = (id: string) => setCareTips((prev) => prev.filter((t) => t.id !== id));
  const resetAll = () => { setProducts(defaultProducts); setFaqs(defaultFaqs); setCareTips(defaultCareTips); };

  return (
    <Ctx.Provider value={{ products, faqs, careTips, getProduct, saveProduct, deleteProduct, saveFaq, deleteFaq, saveCareTip, deleteCareTip, resetAll }}>
      {children}
    </Ctx.Provider>
  );
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
