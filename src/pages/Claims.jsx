import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errMsg } from "../api/axios";
import { formatDateTime } from "../constants";
import Navbar from "../components/Navbar";
import Alert from "../components/Alert";
import Button from "../components/Button";
import Segmented from "../components/Segmented";
import { ClaimBadge } from "../components/Badges";

const tabs = [["review", "To review"], ["mine", "My claims"]];

export default function Claims() {
    const [tab, setTab] = useState("review");
    const [inbox, setInbox] = useState(null);
    const [mine, setMine] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        api.get("/claims/inbox").then(({ data }) => setInbox(data)).catch((e) => setError(errMsg(e)));
        api.get("/claims/mine").then(({ data }) => setMine(data)).catch((e) => setError(errMsg(e)));
    }, []);

    const list = tab === "review" ? inbox : mine;

    return (
        <div className="min-h-screen">
            <Navbar />
            <main className="mx-auto max-w-3xl px-4 py-10">
                <h1 className="font-display text-3xl font-extrabold">Claims</h1>
                <p className="mt-1 mb-6 text-slate">
                    {tab === "review"
                        ? "People who say an item you found is theirs."
                        : "Items you have said are yours."}
                </p>

                <Segmented legend="Claims" name="claimtab" value={tab} options={tabs} onChange={setTab} />

                <div className="mt-6"><Alert type="error">{error}</Alert></div>

                {list === null && !error && (
                    <div className="space-y-3">{[0, 1, 2].map((i) => <div key={i} className="skeleton h-20" />)}</div>
                )}

                {list && list.length === 0 && (
                    <div className="rounded-2xl bg-white px-6 py-14 text-center ring-1 ring-line">
                        {tab === "review" ? (
                            <>
                                <p className="font-display text-xl font-bold">Nothing to review</p>
                                <p className="mt-1 text-slate">When someone claims an item you found, it shows up here.</p>
                            </>
                        ) : (
                            <>
                                <p className="font-display text-xl font-bold">You have not claimed anything</p>
                                <p className="mt-1 text-slate">Find your item in Browse and choose “This is mine”.</p>
                                <Link to="/items" className="mt-5 inline-block"><Button>Browse items</Button></Link>
                            </>
                        )}
                    </div>
                )}

                {list && list.length > 0 && (
                    <ul className="divide-y divide-line overflow-hidden rounded-2xl bg-white ring-1 ring-line">
                        {list.map((c) => (
                            <li key={c.id}>
                                <Link to={`/claims/${c.id}`} className="flex items-center justify-between gap-4 p-4 transition hover:bg-mist/60">
                                    <div className="min-w-0">
                                        <p className="truncate font-semibold">{c.itemTitle}</p>
                                        <p className="truncate text-sm text-slate">
                                            {c.mine ? `Finder: ${c.otherPartyName}` : `From ${c.otherPartyName}`}, {formatDateTime(c.createdAt)}
                                        </p>
                                    </div>
                                    <ClaimBadge status={c.status} />
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </main>
        </div>
    );
}