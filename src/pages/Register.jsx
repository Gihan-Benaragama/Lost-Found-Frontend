import { useState } from "react";
import { Link } from "react-router-dom";
import api, { errMsg } from "../api/axios";
import AuthCard from "../components/AuthCard";
import { inputCls, btnCls, labelCls } from "../ui";

export default function Register() {
    const [form, setForm] = useState({
        fullName: "", email: "", password: "", faculty: "", batch: "",
    });
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [busy, setBusy] = useState(false);

    const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const submit = async (e) => {
        e.preventDefault();
        setError(""); setSuccess(""); setBusy(true);
        try {
            const { data } = await api.post("/auth/register", form);
            setSuccess(data.message);
        } catch (err) {
            setError(errMsg(err));
        } finally {
            setBusy(false);
        }
    };

    return (
        <AuthCard title="Create account">
            {error && <p className="bg-red-100 text-red-700 p-2 rounded mb-4 text-sm">{error}</p>}
            {success && <p className="bg-green-100 text-green-700 p-2 rounded mb-4 text-sm">{success}</p>}
            <form onSubmit={submit} className="space-y-4">
                <div><label className={labelCls}>Full name</label>
                    <input className={inputCls} name="fullName" value={form.fullName} onChange={change} required /></div>
                <div><label className={labelCls}>Email</label>
                    <input className={inputCls} type="email" name="email" value={form.email} onChange={change} required /></div>
                <div><label className={labelCls}>Password (min 8 characters)</label>
                    <input className={inputCls} type="password" name="password" minLength={8} value={form.password} onChange={change} required /></div>
                <div><label className={labelCls}>Faculty</label>
                    <input className={inputCls} name="faculty" value={form.faculty} onChange={change} /></div>
                <div><label className={labelCls}>Batch</label>
                    <input className={inputCls} name="batch" value={form.batch} onChange={change} /></div>
                <button className={btnCls} disabled={busy}>{busy ? "Please wait..." : "Register"}</button>
            </form>
            <p className="text-sm text-center mt-4">
                Already have an account? <Link to="/login" className="text-blue-600">Login</Link>
            </p>
        </AuthCard>
    );
}