import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useNotifications } from "../context/NotificationContext";
import Brand from "./Brand";
import Avatar from "./Avatar";

const linkCls = ({ isActive }) =>
    `whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
        isActive ? "bg-ink text-white" : "text-slate hover:bg-mist hover:text-ink"
    }`;

function Badge({ count, label }) {
    if (count <= 0) return null;
    return (
        <span aria-label={`${count} ${label}`}
              className="ml-1.5 rounded-full bg-signal px-1.5 text-xs font-bold text-ink">{count}</span>
    );
}

export default function Navbar() {
    const { user, logout } = useAuth();
    const { unread, version } = useNotifications();
    const navigate = useNavigate();
    const [pending, setPending] = useState(0);

    // reload the "to review" count on page load and whenever a live notification arrives
    useEffect(() => {
        api.get("/claims/inbox/count").then(({ data }) => setPending(data.count)).catch(() => {});
    }, [version]);

    const handleLogout = async () => {
        await logout();
        navigate("/login");
    };

    return (
        <header className="sticky top-0 z-40 border-b border-line bg-white/85 backdrop-blur">
            <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 pt-3">
                <Link to="/items"><Brand compact /></Link>
                <div className="flex items-center gap-3">
                    <Avatar name={user?.fullName} />
                    <span className="hidden text-sm font-semibold sm:inline">{user?.fullName}</span>
                    <button onClick={handleLogout}
                            className="rounded-lg border border-line px-3 py-1.5 text-sm font-semibold transition hover:bg-mist">
                        Log out
                    </button>
                </div>
            </div>
            <nav aria-label="Main" className="mx-auto flex max-w-5xl items-center gap-1 overflow-x-auto px-4 py-2">
                <NavLink to="/items" end className={linkCls}>Browse</NavLink>
                <NavLink to="/map" className={linkCls}>Map</NavLink>
                <NavLink to="/my-posts" className={linkCls}>My posts</NavLink>
                <NavLink to="/claims" className={linkCls}>Claims<Badge count={pending} label="to review" /></NavLink>
                <NavLink to="/notifications" className={linkCls}>Notifications<Badge count={unread} label="unread" /></NavLink>
                <NavLink to="/profile" className={linkCls}>Profile</NavLink>
                {user?.role === "ADMIN" && <NavLink to="/admin/users" className={linkCls}>Users</NavLink>}
                <Link to="/report"
                      className="ml-auto whitespace-nowrap rounded-lg bg-signal px-4 py-1.5 text-sm font-bold text-ink transition hover:brightness-95">
                    Report an item
                </Link>
            </nav>
        </header>
    );
}