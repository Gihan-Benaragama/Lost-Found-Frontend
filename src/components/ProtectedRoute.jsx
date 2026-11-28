import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, adminOnly = false }) {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="grid min-h-screen place-items-center">
                <div role="status" aria-label="Loading"
                     className="h-8 w-8 animate-spin rounded-full border-4 border-line border-t-ink" />
            </div>
        );
    }
    if (!user) return <Navigate to="/login" replace />;
    if (adminOnly && user.role !== "ADMIN") return <Navigate to="/profile" replace />;
    return children;
}