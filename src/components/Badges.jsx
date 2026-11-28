import { statusLabel } from "../constants";
import { claimStatusLabel } from "../constants";


const claimDot = {
    PENDING: "bg-signal",
    APPROVED: "bg-leaf",
    COMPLETED: "bg-ink-soft",
    REJECTED: "bg-coral",
    CANCELLED: "bg-slate",
    REVOKED: "bg-slate",
};

export function ClaimBadge({ status }) {
    return (
        <span className="inline-flex items-center gap-2 text-sm font-medium">
      <span className={`h-2 w-2 rounded-full ${claimDot[status]}`} />
            {claimStatusLabel[status]}
    </span>
    );
}
export function TypeBadge({ type }) {
    return type === "FOUND" ? (
        <span className="rounded-full bg-signal px-3 py-1 text-xs font-bold text-ink">Found</span>
    ) : (
        <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-ink ring-1 ring-ink">Lost</span>
    );
}

const dot = {
    OPEN: "bg-leaf",
    MATCHED: "bg-signal",
    CLAIMED: "bg-signal",
    RETURNED: "bg-ink-soft",
    CLOSED: "bg-slate",
};

export function StatusBadge({ status }) {
    return (
        <span className="inline-flex items-center gap-2 text-sm font-medium">
      <span className={`h-2 w-2 rounded-full ${dot[status]}`} />
            {statusLabel[status]}
    </span>
    );
}