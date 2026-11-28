import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../api/axios";
import { useToast } from "../components/Toast";
import Navbar from "../components/Navbar";
import ItemForm from "../components/ItemForm";

export default function ReportItem() {
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const toast = useToast();
    const initial = { type: params.get("type") === "found" ? "FOUND" : "LOST" };

    const submit = async ({ data, files }) => {
        const fd = new FormData();
        fd.append("data", new Blob([JSON.stringify(data)], { type: "application/json" }));
        files.forEach((f) => fd.append("images", f));
        const { data: item } = await api.post("/items", fd);
        toast("Item reported.");
        navigate(`/items/${item.id}`);
    };

    return (
        <div className="min-h-screen">
            <Navbar />
            <main className="mx-auto max-w-2xl px-4 py-10">
                <h1 className="font-display text-3xl font-extrabold">Report an item</h1>
                <p className="mt-1 mb-8 text-slate">The more detail you add, the easier it is to match.</p>
                <ItemForm initial={initial} submitLabel="Report item" busyLabel="Reporting…" onSubmit={submit} />
            </main>
        </div>
    );
}