import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errMsg } from "../api/axios";
import Navbar from "../components/Navbar";
import Alert from "../components/Alert";
import Button from "../components/Button";
import { StatusBadge, TypeBadge } from "../components/Badges";
import { categoryLabel, formatDate, imgUrl } from "../constants";

export default function MyPosts() {
    const [items, setItems] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        api.get("/items/mine").then(({ data }) => setItems(data)).catch((e) => setError(errMsg(e)));
    }, []);

    return (
        <div className="min-h-screen">
            <Navbar />
            <main className="mx-auto max-w-3xl px-4 py-10">
                <h1 className="font-display text-3xl font-extrabold">My posts</h1>
                <p className="mt-1 mb-6 text-slate">Everything you have reported, newest first.</p>
                <Alert type="error">{error}</Alert>

                {items === null && !error && (
                    <div className="space-y-3">{[0, 1, 2].map((i) => <div key={i} className="skeleton h-24" />)}</div>
                )}

                {items && items.length === 0 && (
                    <div className="rounded-2xl bg-white px-6 py-14 text-center ring-1 ring-line">
                        <p className="font-display text-xl font-bold">You haven’t reported anything yet</p>
                        <p className="mt-1 text-slate">When you lose or find something, it shows up here.</p>
                        <Link to="/report" className="mt-5 inline-block"><Button>Report an item</Button></Link>
                    </div>
                )}

                {items && items.length > 0 && (
                    <ul className="divide-y divide-line overflow-hidden rounded-2xl bg-white ring-1 ring-line">
                        {items.map((item) => (
                            <li key={item.id}>
                                <Link to={`/items/${item.id}`} className="flex items-center gap-4 p-4 transition hover:bg-mist/60">
                                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-mist">
                                        {item.images[0] ? (
                                            <img src={imgUrl(item.images[0].url)} alt="" className="h-full w-full object-cover" />
                                        ) : (
                                            <div className="grid h-full place-items-center px-1 text-center text-[11px] font-semibold text-slate">
                                                {categoryLabel(item.category)}
                                            </div>
                                        )}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate font-semibold">{item.title}</p>
                                        <p className="truncate text-sm text-slate">{item.locationText}, {formatDate(item.eventDate)}</p>
                                        <div className="mt-1.5"><StatusBadge status={item.status} /></div>
                                    </div>
                                    <TypeBadge type={item.type} />
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </main>
        </div>
    );
}