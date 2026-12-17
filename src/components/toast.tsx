"use client";

import { Toast } from "radix-ui";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";

interface ToastItem {
  id: number;
  message: string;
  duration: number;
}

const ToastContext = createContext<(message: string, duration?: number) => void>(() => {});

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const show = useCallback((message: string, duration = 1600) => {
    setItems((prev) => [...prev.slice(-2), { id: Date.now() + Math.random(), message, duration }]);
  }, []);

  return (
    <ToastContext.Provider value={show}>
      <Toast.Provider swipeDirection="up">
        {children}
        {items.map((t) => (
          <Toast.Root
            key={t.id}
            duration={t.duration}
            onOpenChange={(open) => {
              if (!open) setItems((prev) => prev.filter((p) => p.id !== t.id));
            }}
            className="animate-toast-in rounded-lg bg-ink px-4 py-2.5 text-sm font-bold text-bg shadow-lg"
          >
            <Toast.Title>{t.message}</Toast.Title>
          </Toast.Root>
        ))}
        <Toast.Viewport className="fixed left-1/2 top-[max(1rem,env(safe-area-inset-top))] z-[100] flex -translate-x-1/2 flex-col items-center gap-2 outline-none" />
      </Toast.Provider>
    </ToastContext.Provider>
  );
}
