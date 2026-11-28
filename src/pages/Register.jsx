import { useState } from "react";
import { Link } from "react-router-dom";
import api, { errMsg } from "../api/axios";
import AuthCard from "../components/AuthCard";
import Alert from "../components/Alert";
import Field from "../components/Field";
import PasswordField from "../components/PasswordField";
import Button from "../components/Button";

export default function Register() {
    const [form, setForm] = useState({ fullName: "", email: "", password: "", faculty: "", batch: "" });
    const [error, setError] = useState("");
    const [done, setDone] = useState(false);
    const [busy, setBusy] = useState(false);

    const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const submit = async (e) => {
        e.preventDefault();
        setError(""); setBusy(true);
        try {
            await api.post("/auth/register", form);
            setDone(true);
        } catch (err) {
            setError(errMsg(err));
        } finally {
            setBusy(false);
        }
    };

    if (done) {
        return (
            <AuthCard title="Check your inbox" subtitle={`We sent a confirmation link to ${form.email}. You can verify your email with it, or log in now.`}>
                <Link to="/login" className="font-semibold text-ink underline underline-offset-4">Go to log in</Link>
            </AuthCard>
        );
    }

    return (
        <AuthCard title="Create your account" subtitle="It takes a minute. We’ll email a link to confirm your address.">
            <Alert type="error">{error}</Alert>
            <form onSubmit={submit} className="space-y-5">
                <Field id="fullName" label="Full name" autoComplete="name" value={form.fullName} onChange={change} required />
                <Field id="email" label="Email" type="email" autoComplete="email" value={form.email} onChange={change} required />
                <PasswordField id="password" label="Password" autoComplete="new-password" minLength={8}
                               hint="At least 8 characters." value={form.password} onChange={change} required />
                <div className="grid gap-5 sm:grid-cols-2">
                    <Field id="faculty" label="Faculty" value={form.faculty} onChange={change} />
                    <Field id="batch" label="Batch" placeholder="2022" value={form.batch} onChange={change} />
                </div>
                <Button full busy={busy}>{busy ? "Creating account…" : "Create account"}</Button>
            </form>
            <p className="mt-6 text-sm text-slate">
                Already registered?{" "}
                <Link to="/login" className="font-semibold text-ink underline underline-offset-4">Log in</Link>
            </p>
        </AuthCard>
    );
}