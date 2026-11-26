import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api, { errMsg } from "../api/axios";
import AuthCard from "../components/AuthCard";

export default function VerifyEmail() {
    const [params] = useSearchParams();
    const token = params.get("token");
    const [status, setStatus] = useState("loading"); // loading | ok | error
    const [message, setMessage] = useState("");
    const called = useRef(false); // stops double-call in dev mode

    useEffect(() => {
        if (called.current) return;
        called.current = true;
        if (!token) {
            setStatus("error");
            setMessage("Missing token.");
            return;
        }
        api.post(`/auth/verify-email?token=${token}`)
            .then(({ data }) => { setStatus("ok"); setMessage(data.message); })
            .catch((e) => { setStatus("error"); setMessage(errMsg(e)); });
    }, [token]);

    return (
        <AuthCard title="Email verification">
            {status === "loading" && <p className="text-center">Verifying...</p>}
            {status === "ok" && <p className="bg-green-100 text-green-700 p-2 rounded text-center">{message}</p>}
            {status === "error" && <p className="bg-red-100 text-red-700 p-2 rounded text-center">{message}</p>}
            <p className="text-center mt-4"><Link to="/login" className="text-blue-600">Go to login</Link></p>
        </AuthCard>
    );
}