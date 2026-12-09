import React, { createContext, useCallback, useContext, useState } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

const ToastContext = createContext({ showToast: () => {} });

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, type = "success") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 max-w-sm pointer-events-none">
        {toasts.map((t) => {
          const icon =
            t.type === "error" ? (
              <AlertCircle className="h-4 w-4 text-[#F87168] shrink-0" />
            ) : t.type === "info" ? (
              <Info className="h-4 w-4 text-[#579DFF] shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-[#4BCE97] shrink-0" />
            );
          return (
            <div
              key={t.id}
              className="pointer-events-auto flex items-center gap-2.5 rounded-lg border border-[#38414A] bg-[#22272B] px-3.5 py-2.5 text-[13px] font-medium text-[#DEE4EA] shadow-jira-modal"
            >
              {icon}
              <span className="flex-1">{t.message}</span>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                className="rounded p-0.5 text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA]"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
