/**
 * ReducedMotionGate — lê `prefers-reduced-motion` e provê contexto
 * que desativa animações e temporizações em toda a aplicação.
 * Requirements: 7.1
 */
import { createContext, useContext, useEffect, useState } from "react";

export interface ReducedMotionContextValue {
  /** Verdadeiro quando `prefers-reduced-motion: reduce` está ativo. */
  reducedMotion: boolean;
}

export const ReducedMotionContext = createContext<ReducedMotionContextValue>({
  reducedMotion: false,
});

/** Hook de conveniência para consumir o contexto. */
export function useReducedMotion(): boolean {
  return useContext(ReducedMotionContext).reducedMotion;
}

export interface ReducedMotionGateProps {
  children: React.ReactNode;
}

export default function ReducedMotionGate({ children }: ReducedMotionGateProps) {
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return (
    <ReducedMotionContext.Provider value={{ reducedMotion }}>
      {/* Classe aplicada ao body para que as regras CSS do global.css sejam respeitadas */}
      {reducedMotion && (
        <style>{`
          *, *::before, *::after {
            animation: none !important;
            transition-duration: 0.01ms !important;
          }
        `}</style>
      )}
      {children}
    </ReducedMotionContext.Provider>
  );
}
