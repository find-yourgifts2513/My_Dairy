import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

let toastIdCounter = 1;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (type, message, duration = 3400) => {
      if (!message) return;
      const id = toastIdCounter;
      toastIdCounter += 1;
      setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
      if (duration > 0) {
        setTimeout(() => {
          setToasts((prev) => prev.filter((t) => t.id !== id));
        }, duration);
      }
    },
    []
  );

  const showSuccess = useCallback((msg, duration) => push('success', msg, duration), [push]);
  const showError = useCallback((msg, duration = 4500) => push('error', msg, duration), [push]);
  const showInfo = useCallback((msg, duration) => push('info', msg, duration), [push]);

  return (
    <ToastContext.Provider value={{ showSuccess, showError, showInfo, dismiss }}>
      {children}
      {/* Floating Toast Container */}
      <div
        aria-live="polite"
        className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:bottom-5 z-[100] flex flex-col gap-2 pointer-events-none sm:w-full sm:max-w-sm"
      >
        {toasts.map((t) => {
          const isSuccess = t.type === 'success';
          const isError = t.type === 'error';
          return (
            <div
              key={t.id}
              role={isError ? 'alert' : 'status'}
              className={`pointer-events-auto animate-toast flex items-start gap-2.5 px-4 py-3 rounded-2xl border shadow-paper text-xs sm:text-sm font-semibold backdrop-blur-md ${
                isSuccess
                  ? 'bg-app-surface text-app-text border-emerald-500/40'
                  : isError
                  ? 'bg-app-surface text-app-danger border-red-500/45'
                  : 'bg-app-surface text-app-text border-app-border'
              }`}
            >
              {isSuccess ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              ) : isError ? (
                <AlertCircle className="w-4 h-4 text-app-danger shrink-0 mt-0.5" />
              ) : (
                <Info className="w-4 h-4 text-app-accent shrink-0 mt-0.5" />
              )}
              <span className="flex-1 min-w-0 leading-snug break-words">{t.message}</span>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                aria-label="Dismiss message"
                className="text-app-muted hover:text-app-text p-0.5 rounded-md shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}
