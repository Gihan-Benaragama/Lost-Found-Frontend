export const API_ORIGIN = import.meta.env.VITE_API_ORIGIN || "http://localhost:8080";
export const WS_URL = API_ORIGIN.replace(/^http/, "ws") + "/ws";
export const imgUrl = (path) => `${API_ORIGIN}${path}`;
export const formatDistance = (m) => (m < 1000 ? `${m} m` : `${(m / 1000).toFixed(1)} km`);
export const categories = [
    ["ELECTRONICS", "Electronics"],
    ["ID_CARD", "ID card"],
    ["BOOKS", "Books"],
    ["BAGS", "Bags"],
    ["KEYS", "Keys"],
    ["WALLET", "Wallet"],
    ["CLOTHING", "Clothing"],
    ["OTHER", "Other"],
];
export const categoryLabel = (v) => categories.find(([k]) => k === v)?.[1] ?? v;

export const statusLabel = {
    OPEN: "Open",
    MATCHED: "Possible match",
    CLAIMED: "Claim in progress",
    RETURNED: "Returned",
    CLOSED: "Closed",
};

export const formatDate = (d) =>
    new Date(`${d}T00:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

export const formatTime = (t) => (t ? t.slice(0, 5) : "");

export const todayISO = () => {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
};

export const claimStatusLabel = {
    PENDING: "Waiting for review",
    APPROVED: "Approved",
    REJECTED: "Rejected",
    CANCELLED: "Cancelled",
    REVOKED: "Approval withdrawn",
    COMPLETED: "Returned",
};

export const actionLabel = {
    SUBMITTED: "Claim submitted",
    APPROVED: "Claim approved",
    REJECTED: "Claim rejected",
    AUTO_REJECTED: "Claim closed automatically",
    CANCELLED: "Claim cancelled",
    REVOKED: "Approval withdrawn",
    CLAIMER_CONFIRMED: "Claimer confirmed the handover",
    FINDER_CONFIRMED: "Finder confirmed the handover",
    COMPLETED: "Item returned to its owner",
};

export const formatDateTime = (iso) =>
    new Date(iso).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

