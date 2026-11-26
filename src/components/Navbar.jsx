import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate("/login");
    };

    return (
        <nav className="bg-blue-700 text-white px-6 py-3 flex items-center justify-between">
            <span className="font-bold text-lg">Campus Lost &amp; Found</span>
            <div className="flex items-center gap-5">
                <Link to="/profile" className="hover:underline">Profile</Link>
                {user?.role === "ADMIN" && (
                    <Link to="/admin/users" className="hover:underline">Manage Users</Link>
                )}
                <span className="text-sm opacity-80">{user?.fullName}</span>
                <button onClick={handleLogout} className="bg-white text-blue-700 px-3 py-1 rounded-lg text-sm font-medium">
                    Logout
                </button>
            </div>
        </nav>
    );
}