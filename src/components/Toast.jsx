import { createContext, useCallback, useContext, useState } from "react";

const ToastCtx = createContext(null);
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }) {
    const [items, setItems] = useState([]);

    const push = useCallback((message, type = "success") => {
        const id = Date.now() + Math.random();
        setItems((list) => [...list, { id, message, type }]);
        setTimeout(() => setItems((list) => list.filter((t) => t.id !== id)), 3500);
    }, []);

    return (
        <ToastCtx.Provider value={push}>
            {children}
            <div aria-live="polite"
                 className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-center gap-2 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:items-end">
                {items.map((t) => (
                    <div key={t.id}
                         className={`toast-in pointer-events-auto rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-lg ${t.type === "error" ? "bg-coral" : "bg-ink"}`}>
                        {t.message}
                    </div>
                ))}
            </div>
        </ToastCtx.Provider>
    );
}