import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { errMsg } from "../api/axios";
import AuthCard from "../components/AuthCard";
import { inputCls, btnCls, labelCls } from "../ui";

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        setError(""); setBusy(true);
        try {
            const user = await login(email, password);
            navigate(user?.role === "ADMIN" ? "/admin/users" : "/profile");
        } catch (err) {
            setError(errMsg(err));
        } finally {
            setBusy(false);
        }
    };

    return (
        <AuthCard title="Login">
            {error && <p className="bg-red-100 text-red-700 p-2 rounded mb-4 text-sm">{error}</p>}
            <form onSubmit={submit} className="space-y-4">
                <div><label className={labelCls}>Email</label>
                    <input className={inputCls} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
                <div><label className={labelCls}>Password</label>
                    <input className={inputCls} type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
                <button className={btnCls} disabled={busy}>{busy ? "Please wait..." : "Login"}</button>
            </form>
            <div className="text-sm text-center mt-4 space-y-1">
                <p><Link to="/forgot-password" className="text-blue-600">Forgot password?</Link></p>
                <p>No account? <Link to="/register" className="text-blue-600">Register</Link></p>
            </div>
        </AuthCard>
    );
}