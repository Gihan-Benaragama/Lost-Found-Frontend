import { useEffect, useState } from "react";
import api, { errMsg } from "../api/axios";
import { useToast } from "../components/Toast";
import Navbar from "../components/Navbar";
import Avatar from "../components/Avatar";
import Alert from "../components/Alert";
import Button from "../components/Button";
import { inputCls } from "../ui";

export default function AdminUsers() {
    const toast = useToast();
    const [users, setUsers] = useState(null); // null = still loading
    const [query, setQuery] = useState("");
    const [error, setError] = useState("");
    const [pendingId, setPendingId] = useState(null);

    const load = () =>
        api.get("/admin/users")
            .then(({ data }) => setUsers(data))
            .catch((e) => setError(errMsg(e)));

    useEffect(() => { load(); }, []);

    const toggle = async (u) => {
        if (!u.blocked && !window.confirm(`Block ${u.fullName}? They will be logged out right away.`)) return;
        setPendingId(u.id);
        try {
            await api.patch(`/admin/users/${u.id}/${u.blocked ? "unblock" : "block"}`);
            await load();
            toast(u.blocked ? `${u.fullName} unblocked.` : `${u.fullName} blocked.`);
        } catch (e) {
            toast(errMsg(e), "error");
        } finally {
            setPendingId(null);
        }
    };

    const q = query.trim().toLowerCase();
    const list = (users || []).filter((u) => `${u.fullName} ${u.email}`.toLowerCase().includes(q));
    const blockedCount = (users || []).filter((u) => u.blocked).length;

    return (
        <div className="min-h-screen">
            <Navbar />
            <main className="mx-auto max-w-5xl px-4 py-10">
                <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h1 className="font-display text-3xl font-extrabold">Users</h1>
                        {users && (
                            <p className="mt-1 text-slate">
                                {users.length} registered, {blockedCount} blocked
                            </p>
                        )}
                    </div>
                    <div className="w-full sm:w-72">
                        <label htmlFor="search" className="sr-only">Search users</label>
                        <input id="search" className={inputCls} placeholder="Search by name or email"
                               value={query} onChange={(e) => setQuery(e.target.value)} />
                    </div>
                </div>

                <Alert type="error">{error}</Alert>

                <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-line">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-line text-slate">
                        <tr>
                            <th className="px-4 py-3 font-semibold">User</th>
                            <th className="hidden px-4 py-3 font-semibold sm:table-cell">Faculty</th>
                            <th className="px-4 py-3 font-semibold">Status</th>
                            <th className="px-4 py-3 text-right font-semibold">Action</th>
                        </tr>
                        </thead>
                        <tbody>
                        {users === null &&
                            Array.from({ length: 5 }).map((_, i) => (
                                <tr key={i} className="border-t border-line">
                                    <td className="px-4 py-4"><div className="skeleton h-9 w-48" /></td>
                                    <td className="hidden px-4 py-4 sm:table-cell"><div className="skeleton h-4 w-24" /></td>
                                    <td className="px-4 py-4"><div className="skeleton h-4 w-16" /></td>
                                    <td className="px-4 py-4"><div className="skeleton ml-auto h-8 w-20" /></td>
                                </tr>
                            ))}

                        {list.map((u) => (
                            <tr key={u.id} className="border-t border-line transition hover:bg-mist/60">
                                <td className="px-4 py-3">
                                    <div className="flex items-center gap-3">
                                        <Avatar name={u.fullName} />
                                        <div className="min-w-0">
                                            <p className="truncate font-semibold">{u.fullName}</p>
                                            <p className="truncate text-slate">{u.email}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="hidden px-4 py-3 sm:table-cell">{u.faculty || "Not set"}</td>
                                <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-2 font-medium">
                      <span className={`h-2 w-2 rounded-full ${u.blocked ? "bg-coral" : "bg-leaf"}`} />
                        {u.blocked ? "Blocked" : "Active"}
                    </span>
                                </td>
                                <td className="px-4 py-3 text-right">
                                    {u.role === "ADMIN" ? (
                                        <span className="text-slate">Admin</span>
                                    ) : (
                                        <Button variant={u.blocked ? "success" : "danger"} className="!px-3 !py-1.5 text-sm"
                                                busy={pendingId === u.id} onClick={() => toggle(u)}>
                                            {u.blocked ? "Unblock" : "Block"}
                                        </Button>
                                    )}
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>

                    {users && list.length === 0 && (
                        <p className="px-4 py-10 text-center text-slate">
                            No users match “{query}”. Try a different name or email.
                        </p>
                    )}
                </div>
            </main>
        </div>
    );
}