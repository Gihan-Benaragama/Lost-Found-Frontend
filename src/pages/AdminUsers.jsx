import { useEffect, useState } from "react";
import api, { errMsg } from "../api/axios";
import Navbar from "../components/Navbar";

export default function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [error, setError] = useState("");

    const load = () =>
        api.get("/admin/users")
            .then(({ data }) => setUsers(data))
            .catch((e) => setError(errMsg(e)));

    useEffect(() => { load(); }, []);

    const toggle = async (u) => {
        try {
            await api.patch(`/admin/users/${u.id}/${u.blocked ? "unblock" : "block"}`);
            load();
        } catch (e) {
            setError(errMsg(e));
        }
    };

    return (
        <div className="min-h-screen bg-gray-100">
            <Navbar />
            <div className="max-w-5xl mx-auto p-6">
                <h2 className="text-xl font-bold mb-4">All users</h2>
                {error && <p className="bg-red-100 text-red-700 p-2 rounded mb-3 text-sm">{error}</p>}
                <div className="bg-white rounded-2xl shadow overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50 text-gray-600">
                        <tr>
                            <th className="p-3">Name</th><th className="p-3">Email</th>
                            <th className="p-3">Role</th><th className="p-3">Faculty</th>
                            <th className="p-3">Status</th><th className="p-3">Action</th>
                        </tr>
                        </thead>
                        <tbody>
                        {users.map((u) => (
                            <tr key={u.id} className="border-t">
                                <td className="p-3">{u.fullName}</td>
                                <td className="p-3">{u.email}</td>
                                <td className="p-3">{u.role}</td>
                                <td className="p-3">{u.faculty}</td>
                                <td className="p-3">
                                    {u.blocked
                                        ? <span className="text-red-600 font-medium">Blocked</span>
                                        : <span className="text-green-600 font-medium">Active</span>}
                                </td>
                                <td className="p-3">
                                    {u.role !== "ADMIN" && (
                                        <button onClick={() => toggle(u)}
                                                className={`px-3 py-1 rounded-lg text-white ${u.blocked ? "bg-green-600" : "bg-red-600"}`}>
                                            {u.blocked ? "Unblock" : "Block"}
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}