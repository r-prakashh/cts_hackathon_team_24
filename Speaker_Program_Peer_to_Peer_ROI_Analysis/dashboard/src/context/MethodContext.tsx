import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { Method } from "../lib/types";

interface MethodContextValue {
  method: Method;
  setMethod: (m: Method) => void;
}

const MethodContext = createContext<MethodContextValue | null>(null);

export function MethodProvider({ children }: { children: ReactNode }) {
  const [method, setMethod] = useState<Method>("nnm");
  const value = useMemo(() => ({ method, setMethod }), [method]);
  return <MethodContext.Provider value={value}>{children}</MethodContext.Provider>;
}

export function useMethod() {
  const ctx = useContext(MethodContext);
  if (!ctx) throw new Error("useMethod must be used within MethodProvider");
  return ctx;
}
