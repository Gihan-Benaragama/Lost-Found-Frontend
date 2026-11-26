import { useState } from "react";
import { Link } from "react-router-dom";
import api, { errMsg } from "../api/axios";
import AuthCard from "../components/AuthCard";
import { inputCls, btnCls, labelCls } from "../ui";

export default function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [msg, setMsg] = useState("");
    const [error, setError] = useState("");

    const submit = async (e) => {
        e.preventDefault();
        setMsg(""); setError("");
        try {
            const { data } = await api.post("/auth/forgot-password", { email });
            setMsg(data.message);
        } catch (err) {
            setError(errMsg(err));
        }
    };

    return (
        <AuthCard title="Forgot password">
            {error && <p className="bg-red-100 text-red-700 p-2 rounded mb-4 text-sm">{error}</p>}
            {msg && <p className="bg-green-100 text-green-700 p-2 rounded mb-4 text-sm">{msg}</p>}
            <form onSubmit={submit} className="space-y-4">
                <div><label className={labelCls}>Your email</label>
                    <input className={inputCls} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
                <button className={btnCls}>Send reset link</button>
            </form>
            <p className="text-sm text-center mt-4"><Link to="/login" className="text-blue-600">Back to login</Link></p>
        </AuthCard>
    );
}