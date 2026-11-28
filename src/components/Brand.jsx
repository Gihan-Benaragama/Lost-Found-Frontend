export default function Brand({ light = false, compact = false }) {
    return (
        <div className={`flex items-center gap-2.5 ${light ? "text-white" : "text-ink"}`}>
      <span className={`grid h-9 w-9 place-items-center rounded-xl ${light ? "bg-signal text-ink" : "bg-ink text-signal"}`}>
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z" />
          <circle cx="7.5" cy="7.5" r="1.5" />
        </svg>
      </span>
            <span className={`font-display text-lg font-extrabold ${compact ? "hidden sm:inline" : ""}`}>
        Campus Lost &amp; Found
      </span>
        </div>
    );
}