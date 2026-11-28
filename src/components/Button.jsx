const variants = {
    primary: "bg-ink text-white hover:bg-ink-soft",
    danger: "bg-coral text-white hover:brightness-110",
    success: "bg-leaf text-white hover:brightness-110",
    ghost: "border border-line bg-white text-ink hover:bg-mist",
};

export default function Button({ busy = false, variant = "primary", full = false, className = "", children, ...props }) {
    return (
        <button
            {...props}
            disabled={busy || props.disabled}
            className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-semibold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 ${full ? "w-full" : ""} ${variants[variant]} ${className}`}
        >
            {busy && (
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".3" strokeWidth="3" />
                    <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
            )}
            {children}
        </button>
    );
}