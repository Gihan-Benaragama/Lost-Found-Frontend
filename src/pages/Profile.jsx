import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { errMsg } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/Toast";
import Navbar from "../components/Navbar";
import Avatar from "../components/Avatar";
import Alert from "../components/Alert";
import Field from "../components/Field";
import PasswordField from "../components/PasswordField";
import Button from "../components/Button";
import { labelCls } from "../ui";

const contactOptions = [
    ["EMAIL", "Email"],
    ["PHONE", "Phone"],
    ["IN_APP_CHAT", "In-app chat"],
];

function Section({ title, hint, children }) {
    return (
        <section className="grid gap-4 border-t border-line py-8 md:grid-cols-[220px_1fr] md:gap-10">
            <div>
                <h2 className="font-display text-xl font-bold">{title}</h2>
                <p className="mt-1 text-sm text-slate">{hint}</p>
            </div>
            <div>{children}</div>
        </section>
    );
}

export default function Profile() {
    const { user, setUser, logout } = useAuth();
    const toast = useToast();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        fullName: user.fullName || "",
        faculty: user.faculty || "",
        batch: user.batch || "",
        phone: user.phone || "",
        contactPreference: user.contactPreference || "EMAIL",
    });
    const [saving, setSaving] = useState(false);
    const [profileErr, setProfileErr] = useState("");

    const [pw, setPw] = useState({ currentPassword: "", newPassword: "" });
    const [pwBusy, setPwBusy] = useState(false);
    const [pwErr, setPwErr] = useState("");

    const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const saveProfile = async (e) => {
        e.preventDefault();
        setProfileErr(""); setSaving(true);
        try {
            const { data } = await api.put("/users/me", form);
            setUser(data);
            toast("Profile saved.");
        } catch (err) {
            setProfileErr(errMsg(err));
        } finally {
            setSaving(false);
        }
    };

    const changePassword = async (e) => {
        e.preventDefault();
        setPwErr(""); setPwBusy(true);
        try {
            await api.put("/users/me/password", pw);
            await logout(); // the backend ends all sessions after a password change
            toast("Password changed. Log in with your new password.");
            navigate("/login");
        } catch (err) {
            setPwErr(errMsg(err));
            setPwBusy(false);
        }
    };

    return (
        <div className="min-h-screen">
            <Navbar />
            <main className="mx-auto max-w-3xl px-4 py-10">
                <div className="mb-8 flex items-center gap-5">
                    <Avatar name={user.fullName} size="h-16 w-16 text-xl" />
                    <div className="min-w-0">
                        <h1 className="truncate font-display text-3xl font-extrabold">{user.fullName}</h1>
                        <p className="truncate text-slate">{user.email}</p>
                    </div>
                    <span className="ml-auto rounded-full bg-signal/30 px-3 py-1 text-sm font-semibold">
            {user.role === "ADMIN" ? "Admin" : "Student"}
          </span>
                </div>

                <Section title="Your details" hint="Finders and admins see your name. Your email stays private.">
                    <Alert type="error">{profileErr}</Alert>
                    <form onSubmit={saveProfile} className="space-y-5">
                        <Field id="fullName" label="Full name" value={form.fullName} onChange={change} required />
                        <div className="grid gap-5 sm:grid-cols-2">
                            <Field id="faculty" label="Faculty" value={form.faculty} onChange={change} />
                            <Field id="batch" label="Batch" value={form.batch} onChange={change} />
                        </div>
                        <Field id="phone" label="Phone" type="tel" autoComplete="tel" value={form.phone} onChange={change} />

                        <fieldset>
                            <legend className={labelCls}>How should people contact you?</legend>
                            <div className="grid grid-cols-3 gap-2">
                                {contactOptions.map(([value, label]) => (
                                    <label key={value} className="cursor-pointer">
                                        <input type="radio" name="contactPreference" value={value}
                                               checked={form.contactPreference === value} onChange={change}
                                               className="peer sr-only" />
                                        <span className="block rounded-xl border border-line bg-white py-2.5 text-center text-sm font-semibold text-slate transition peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white peer-focus-visible:ring-4 peer-focus-visible:ring-signal/60">
                      {label}
                    </span>
                                    </label>
                                ))}
                            </div>
                        </fieldset>

                        <Button busy={saving}>{saving ? "Saving…" : "Save changes"}</Button>
                    </form>
                </Section>

                <Section title="Password" hint="After you change it, you’ll be logged out on every device.">
                    <Alert type="error">{pwErr}</Alert>
                    <form onSubmit={changePassword} className="space-y-5">
                        <PasswordField id="currentPassword" label="Current password" autoComplete="current-password"
                                       value={pw.currentPassword}
                                       onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} required />
                        <PasswordField id="newPassword" label="New password" autoComplete="new-password" minLength={8}
                                       hint="At least 8 characters." value={pw.newPassword}
                                       onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} required />
                        <Button variant="ghost" busy={pwBusy}>{pwBusy ? "Changing…" : "Change password"}</Button>
                    </form>
                </Section>
            </main>
        </div>
    );
}