import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { errMsg } from "../api/axios";
import AuthCard from "../components/AuthCard";
import Alert from "../components/Alert";
import Field from "../components/Field";
import PasswordField from "../components/PasswordField";
import Button from "../components/Button";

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
            navigate(user?.role === "ADMIN" ? "/admin/users" : "/items");
        } catch (err) {
            setError(errMsg(err));
        } finally {
            setBusy(false);
        }
    };

    return (
        <AuthCard title="Welcome back" subtitle="Log in to report or claim an item.">
            <Alert type="error">{error}</Alert>
            <form onSubmit={submit} className="space-y-5">
                <Field id="email" label="Email" type="email" autoComplete="email"
                       value={email} onChange={(e) => setEmail(e.target.value)} required />
                <PasswordField id="password" label="Password" autoComplete="current-password"
                               value={password} onChange={(e) => setPassword(e.target.value)} required />
                <div className="text-right">
                    <Link to="/forgot-password" className="text-sm font-semibold underline-offset-4 hover:underline">
                        Forgot password?
                    </Link>
                </div>
                <Button full busy={busy}>{busy ? "Logging in…" : "Log in"}</Button>
            </form>
            <p className="mt-6 text-sm text-slate">
                New here?{" "}
                <Link to="/register" className="font-semibold text-ink underline underline-offset-4">Create an account</Link>
            </p>
        </AuthCard>
    );
}