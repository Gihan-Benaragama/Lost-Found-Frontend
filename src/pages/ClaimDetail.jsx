import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { errMsg } from "../api/axios";
import { actionLabel, formatDateTime } from "../constants";
import { inputCls, labelCls } from "../ui";
import { useToast } from "../components/Toast";
import Navbar from "../components/Navbar";
import Alert from "../components/Alert";
import Button from "../components/Button";
import ProofImage from "../components/ProofImage";
import { ClaimBadge } from "../components/Badges";

function Section({ title, children }) {
    return (
        <section className="border-t border-line py-6">
            <h2 className="mb-3 font-display text-xl font-bold">{title}</h2>
            {children}
        </section>
    );
}

export default function ClaimDetail() {
    const { id } = useParams();
    const toast = useToast();
    const [claim, setClaim] = useState(null);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState("");
    const [rejecting, setRejecting] = useState(false);
    const [reason, setReason] = useState("");

    useEffect(() => {
        api.get(`/claims/${id}`).then(({ data }) => setClaim(data)).catch((e) => setError(errMsg(e)));
    }, [id]);

    const act = async (path, body, done, key) => {
        setBusy(key);
        try {
            const { data } = await api.post(`/claims/${id}/${path}`, body ?? null);
            setClaim(data);
            toast(done);
            setRejecting(false);
            setReason("");
        } catch (e) {
            toast(errMsg(e), "error");
        } finally {
            setBusy("");
        }
    };

    const ask = (text, fn) => { if (window.confirm(text)) fn(); };

    const c = claim;
    const reviewerView = c && c.answers.some((a) => a.expected != null);

    return (
        <div className="min-h-screen">
            <Navbar />
            <main className="mx-auto max-w-2xl px-4 py-10">
                <Link to="/claims" className="text-sm font-semibold underline-offset-4 hover:underline">Back to claims</Link>
                <div className="mt-6"><Alert type="error">{error}</Alert></div>
                {!c && !error && <div className="mt-4 space-y-3"><div className="skeleton h-10 w-2/3" /><div className="skeleton h-40" /></div>}

                {c && (
                    <>
                        <div className="mt-4">
                            <ClaimBadge status={c.status} />
                            <h1 className="mt-2 font-display text-3xl font-extrabold">{c.itemTitle}</h1>
                            <p className="mt-1 text-slate">
                                {c.mine ? `Your claim, sent to ${c.otherPartyName}` : `Claim from ${c.otherPartyName}`}
                                {" · "}{formatDateTime(c.createdAt)}
                            </p>
                            <Link to={`/items/${c.itemId}`} className="mt-2 inline-block text-sm font-semibold underline underline-offset-4">
                                View the item
                            </Link>
                        </div>

                        {c.decisionNote && (
                            <div className="mt-6">
                                <Alert type="error">
                                    {c.status === "REJECTED" ? "Reason for rejection: " : "Note: "}{c.decisionNote}
                                </Alert>
                            </div>
                        )}

                        <div className="mt-6">
                            <Section title={reviewerView ? "Their answers" : "Your answers"}>
                                <dl className="space-y-4 text-sm">
                                    {c.answers.map((a, i) => (
                                        <div key={i}>
                                            <dt className="font-semibold">{a.question}</dt>
                                            <dd className="mt-1">
                                                <span className="text-slate">{reviewerView ? "They answered: " : "You answered: "}</span>{a.answer}
                                            </dd>
                                            {a.expected != null && (
                                                <dd className="mt-0.5">
                                                    <span className="text-slate">Correct answer: </span>
                                                    <span className="font-semibold">{a.expected}</span>
                                                </dd>
                                            )}
                                        </div>
                                    ))}
                                </dl>
                                {c.message && (
                                    <p className="mt-4 whitespace-pre-line rounded-xl bg-white p-4 text-sm ring-1 ring-line">{c.message}</p>
                                )}
                            </Section>

                            {c.proofs.length > 0 && (
                                <Section title="Proof photos">
                                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                        {c.proofs.map((p, i) => <ProofImage key={p.id} url={p.url} label={`Proof photo ${i + 1}`} />)}
                                    </div>
                                </Section>
                            )}

                            {c.canReview && (
                                <Section title="Your decision">
                                    <p className="mb-4 text-sm text-slate">
                                        Compare their answers with the correct ones and with the item in front of you.
                                        When you approve, the item is marked as claimed and you both see each other’s contact details.
                                    </p>
                                    {!rejecting ? (
                                        <div className="flex flex-wrap gap-3">
                                            <Button variant="success" busy={busy === "approve"}
                                                    onClick={() => ask("Approve this claim?", () => act("approve", null, "Claim approved.", "approve"))}>
                                                Approve claim
                                            </Button>
                                            <Button variant="ghost" onClick={() => setRejecting(true)}>Reject claim</Button>
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            <label htmlFor="reason" className={labelCls}>Reason (optional, the claimer will see it)</label>
                                            <textarea id="reason" rows={3} maxLength={500} className={inputCls}
                                                      value={reason} onChange={(e) => setReason(e.target.value)} />
                                            <div className="flex gap-3">
                                                <Button variant="danger" busy={busy === "reject"}
                                                        onClick={() => act("reject", { reason }, "Claim rejected.", "reject")}>
                                                    Reject claim
                                                </Button>
                                                <Button variant="ghost" onClick={() => setRejecting(false)}>Cancel</Button>
                                            </div>
                                        </div>
                                    )}
                                </Section>
                            )}

                            {c.status === "APPROVED" && (
                                <Section title="Hand over the item">
                                    <p className="text-sm text-slate">
                                        Contact {c.otherPartyName}, then meet in a public place on campus, or use the security office.
                                    </p>
                                    <p className="mt-3 rounded-xl bg-signal/30 px-4 py-3 text-sm font-semibold">{c.otherPartyContact}</p>
                                    <ul className="mt-4 space-y-1 text-sm">
                                        {(c.iConfirmed || c.canConfirm) && (
                                            <li>{c.iConfirmed ? "You confirmed the handover." : "You have not confirmed yet."}</li>
                                        )}
                                        <li>{c.otherConfirmed ? `${c.otherPartyName} confirmed the handover.` : `Waiting for ${c.otherPartyName} to confirm.`}</li>
                                    </ul>
                                    <div className="mt-4 flex flex-wrap gap-3">
                                        {c.canConfirm && (
                                            <Button busy={busy === "confirm"}
                                                    onClick={() => act("confirm-handover", null, "Handover confirmed.", "confirm")}>
                                                Confirm handover
                                            </Button>
                                        )}
                                        {c.mine ? (
                                            <Button variant="ghost" busy={busy === "cancel"}
                                                    onClick={() => ask("Cancel your claim? The item will become open to others again.", () => act("cancel", null, "Claim cancelled.", "cancel"))}>
                                                Cancel my claim
                                            </Button>
                                        ) : (
                                            reviewerView && (
                                                <Button variant="ghost" busy={busy === "revoke"}
                                                        onClick={() => ask("Withdraw your approval? The item will become open to claims again.", () => act("revoke", {}, "Approval withdrawn.", "revoke"))}>
                                                    Withdraw approval
                                                </Button>
                                            )
                                        )}
                                    </div>
                                </Section>
                            )}

                            {c.status === "COMPLETED" && (
                                <Section title="Returned">
                                    <p className="text-sm text-slate">Both of you confirmed the handover. This item is back with its owner. Thank you!</p>
                                </Section>
                            )}

                            {c.mine && c.status === "PENDING" && (
                                <Section title="Waiting for the finder">
                                    <p className="mb-4 text-sm text-slate">You will see the result here. You can cancel while it is waiting.</p>
                                    <Button variant="ghost" busy={busy === "cancel"}
                                            onClick={() => ask("Cancel your claim?", () => act("cancel", null, "Claim cancelled.", "cancel"))}>
                                        Cancel my claim
                                    </Button>
                                </Section>
                            )}

                            <Section title="History">
                                <ol className="space-y-4 border-l-2 border-line pl-5">
                                    {c.events.map((e, i) => (
                                        <li key={i} className="relative text-sm">
                                            <span className="absolute -left-[27px] top-1.5 h-2.5 w-2.5 rounded-full bg-ink" />
                                            <p className="font-semibold">{actionLabel[e.action]}</p>
                                            <p className="text-slate">{e.actorName}, {formatDateTime(e.at)}</p>
                                            {e.note && <p className="mt-0.5">{e.note}</p>}
                                        </li>
                                    ))}
                                </ol>
                            </Section>
                        </div>
                    </>
                )}
            </main>
        </div>
    );
}