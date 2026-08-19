import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

const STORAGE_KEY = "pharmaroi-value-per-rx";
export const DEFAULT_VALUE_PER_RX = 150;
export const MIN_VALUE_PER_RX = 10;
export const MAX_VALUE_PER_RX = 500;

interface ValueAssumptionContextValue {
  valuePerRx: number;
  setValuePerRx: (n: number) => void;
  resetValuePerRx: () => void;
}

const ValueAssumptionContext = createContext<ValueAssumptionContextValue | null>(null);

function getInitialValue(): number {
  if (typeof window === "undefined") return DEFAULT_VALUE_PER_RX;
  const stored = Number(window.localStorage.getItem(STORAGE_KEY));
  if (!stored || Number.isNaN(stored)) return DEFAULT_VALUE_PER_RX;
  return Math.min(MAX_VALUE_PER_RX, Math.max(MIN_VALUE_PER_RX, stored));
}

export function ValueAssumptionProvider({ children }: { children: ReactNode }) {
  const [valuePerRx, setValuePerRx] = useState<number>(getInitialValue);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, String(valuePerRx));
  }, [valuePerRx]);

  const value = useMemo(
    () => ({
      valuePerRx,
      setValuePerRx: (n: number) => setValuePerRx(Math.min(MAX_VALUE_PER_RX, Math.max(MIN_VALUE_PER_RX, n))),
      resetValuePerRx: () => setValuePerRx(DEFAULT_VALUE_PER_RX),
    }),
    [valuePerRx]
  );

  return <ValueAssumptionContext.Provider value={value}>{children}</ValueAssumptionContext.Provider>;
}

export function useValueAssumption() {
  const ctx = useContext(ValueAssumptionContext);
  if (!ctx) throw new Error("useValueAssumption must be used within ValueAssumptionProvider");
  return ctx;
}
