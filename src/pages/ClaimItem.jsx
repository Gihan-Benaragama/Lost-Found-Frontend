import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api, { errMsg } from "../api/axios";
import { formatDate, imgUrl } from "../constants";
import { inputCls, labelCls } from "../ui";
import { useToast } from "../components/Toast";
import Navbar from "../components/Navbar";
import Alert from "../components/Alert";
import Button from "../components/Button";
import ImagePicker from "../components/ImagePicker";

export default function ClaimItem() {
    const { id } = useParams();
    const navigate = useNavigate();
    const toast = useToast();

    const [item, setItem] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [answers, setAnswers] = useState({});
    const [message, setMessage] = useState("");
    const [files, setFiles] = useState([]);
    const [loadError, setLoadError] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        Promise.all([api.get(`/items/${id}`), api.get(`/items/${id}/claim-questions`)])
            .then(([itemRes, qRes]) => { setItem(itemRes.data); setQuestions(qRes.data); })
            .catch((e) => setLoadError(errMsg(e)));
    }, [id]);

    const submit = async (e) => {
        e.preventDefault();
        setError("");
        if (questions.some((q) => !(answers[q.id] || "").trim())) {
            setError("Answer every question.");
            return;
        }
        setBusy(true);
        try {
            const data = {
                answers: questions.map((q) => ({ questionId: q.id, answer: answers[q.id].trim() })),
                message: message.trim() || null,
            };
            const fd = new FormData();
            fd.append("data", new Blob([JSON.stringify(data)], { type: "application/json" }));
            files.forEach((f) => fd.append("proofs", f));
            const { data: claim } = await api.post(`/items/${id}/claims`, fd);
            toast("Claim sent. The finder will review it.");
            navigate(`/claims/${claim.id}`);
        } catch (err) {
            setError(errMsg(err));
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="min-h-screen">
            <Navbar />
            <main className="mx-auto max-w-2xl px-4 py-10">
                <Link to={`/items/${id}`} className="text-sm font-semibold underline-offset-4 hover:underline">Back to the item</Link>
                <h1 className="mt-4 font-display text-3xl font-extrabold">Claim this item</h1>

                <div className="mt-6"><Alert type="error">{loadError}</Alert></div>

                {!item && !loadError && <div className="skeleton h-40" />}

                {item && (
                    <>
                        <div className="mt-4 flex items-center gap-4 rounded-2xl bg-white p-4 ring-1 ring-line">
                            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-mist">
                                {item.images[0] && <img src={imgUrl(item.images[0].url)} alt="" className="h-full w-full object-cover" />}
                            </div>
                            <div className="min-w-0">
                                <p className="truncate font-semibold">{item.title}</p>
                                <p className="truncate text-sm text-slate">Found at {item.locationText}, {formatDate(item.eventDate)}</p>
                            </div>
                        </div>

                        <p className="mt-6 text-slate">
                            Answer these questions about the item. Only its real owner will know the answers, and the finder
                            will compare them with the correct ones. You have 3 attempts.
                        </p>

                        <form onSubmit={submit} className="mt-6 space-y-6">
                            <Alert type="error">{error}</Alert>

                            {questions.map((q, i) => (
                                <div key={q.id}>
                                    <label htmlFor={`a-${q.id}`} className={labelCls}>{i + 1}. {q.question}</label>
                                    <textarea id={`a-${q.id}`} rows={2} maxLength={300} className={inputCls}
                                              value={answers[q.id] || ""}
                                              onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })} />
                                </div>
                            ))}

                            <div>
                                <label htmlFor="message" className={labelCls}>Message to the finder (optional)</label>
                                <textarea id="message" rows={3} maxLength={1000} className={inputCls}
                                          value={message} onChange={(e) => setMessage(e.target.value)} />
                            </div>

                            <div>
                                <p className={labelCls}>Proof photos (optional)</p>
                                <p className="mb-3 text-xs text-slate">
                                    A receipt, a box, or an older photo of you with the item can help. Only the finder and admins can see these.
                                    Do not include ID numbers or card details.
                                </p>
                                <ImagePicker files={files} setFiles={setFiles} max={2} onError={setError} />
                            </div>

                            <Button busy={busy}>{busy ? "Sending…" : "Send claim"}</Button>
                        </form>
                    </>
                )}
            </main>
        </div>
    );
}