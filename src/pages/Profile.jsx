import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { errMsg } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import { inputCls, btnCls, labelCls } from "../ui";

export default function Profile() {
    const { user, setUser, logout } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        fullName: user.fullName || "",
        faculty: user.faculty || "",
        batch: user.batch || "",
        phone: user.phone || "",
        contactPreference: user.contactPreference || "EMAIL",
    });
    const [profileMsg, setProfileMsg] = useState("");
    const [profileErr, setProfileErr] = useState("");

    const [pw, setPw] = useState({ currentPassword: "", newPassword: "" });
    const [pwErr, setPwErr] = useState("");

    const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const saveProfile = async (e) => {
        e.preventDefault();
        setProfileMsg(""); setProfileErr("");
        try {
            const { data } = await api.put("/users/me", form);
            setUser(data);
            setProfileMsg("Profile updated.");
        } catch (err) {
            setProfileErr(errMsg(err));
        }
    };

    const changePassword = async (e) => {
        e.preventDefault();
        setPwErr("");
        try {
            await api.put("/users/me/password", pw);
            await logout(); // backend logs out all sessions after a password change
            navigate("/login");
        } catch (err) {
            setPwErr(errMsg(err));
        }
    };

    return (
        <div className="min-h-screen bg-gray-100">
            <Navbar />
            <div className="max-w-2xl mx-auto p-6 space-y-6">

                <div className="bg-white rounded-2xl shadow p-6">
                    <h2 className="text-xl font-bold mb-1">My profile</h2>
                    <p className="text-sm text-gray-500 mb-4">{user.email} · {user.role}</p>
                    {profileErr && <p className="bg-red-100 text-red-700 p-2 rounded mb-3 text-sm">{profileErr}</p>}
                    {profileMsg && <p className="bg-green-100 text-green-700 p-2 rounded mb-3 text-sm">{profileMsg}</p>}
                    <form onSubmit={saveProfile} className="space-y-4">
                        <div><label className={labelCls}>Full name</label>
                            <input className={inputCls} name="fullName" value={form.fullName} onChange={change} required /></div>
                        <div><label className={labelCls}>Faculty</label>
                            <input className={inputCls} name="faculty" value={form.faculty} onChange={change} /></div>
                        <div><label className={labelCls}>Batch</label>
                            <input className={inputCls} name="batch" value={form.batch} onChange={change} /></div>
                        <div><label className={labelCls}>Phone</label>
                            <input className={inputCls} name="phone" value={form.phone} onChange={change} /></div>
                        <div><label className={labelCls}>Preferred contact method</label>
                            <select className={inputCls} name="contactPreference" value={form.contactPreference} onChange={change}>
                                <option value="EMAIL">Email</option>
                                <option value="PHONE">Phone</option>
                                <option value="IN_APP_CHAT">In-app chat</option>
                            </select></div>
                        <button className={btnCls}>Save changes</button>
                    </form>
                </div>

                <div className="bg-white rounded-2xl shadow p-6">
                    <h2 className="text-xl font-bold mb-4">Change password</h2>
                    {pwErr && <p className="bg-red-100 text-red-700 p-2 rounded mb-3 text-sm">{pwErr}</p>}
                    <form onSubmit={changePassword} className="space-y-4">
                        <div><label className={labelCls}>Current password</label>
                            <input className={inputCls} type="password" value={pw.currentPassword}
                                   onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} required /></div>
                        <div><label className={labelCls}>New password (min 8 characters)</label>
                            <input className={inputCls} type="password" minLength={8} value={pw.newPassword}
                                   onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} required /></div>
                        <button className={btnCls}>Change password</button>
                    </form>
                </div>

            </div>
        </div>
    );
}