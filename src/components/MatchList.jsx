import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { categoryLabel, formatDate, imgUrl } from "../constants";

const labelStyle = {
    "Strong match": "bg-ink text-white",
    "Good match": "bg-signal text-ink",
    "Possible match": "bg-white text-ink ring-1 ring-ink",
};

export default function MatchList({ itemId, type }) {
    const [matches, setMatches] = useState(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        api.get(`/items/${itemId}/matches`)
            .then(({ data }) => setMatches(data))
            .catch(() => setFailed(true));
    }, [itemId]);

    return (
        <section className="mt-8 border-t border-line pt-6">
            <h2 className="font-display text-xl font-bold">Possible matches</h2>
            <p className="mb-4 mt-1 text-sm text-slate">
                {type === "LOST"
                    ? "These found items look like yours. Open one and choose “This is mine” if it is."
                    : "These lost reports could belong to the owner of what you found. The owner will need to claim it with the right answers."}
            </p>

            {failed && <p className="text-sm text-coral">We couldn’t load matches. Try again later.</p>}
            {!failed && matches === null && <div className="skeleton h-20" />}

            {matches && matches.length === 0 && (
                <p className="rounded-xl bg-white p-4 text-sm text-slate ring-1 ring-line">
                    No matches yet. We’ll notify you as soon as one appears.
                </p>
            )}

            {matches && matches.length > 0 && (
                <ul className="divide-y divide-line overflow-hidden rounded-xl bg-white ring-1 ring-line">
                    {matches.map((m) => (
                        <li key={m.item.id}>
                            <Link to={`/items/${m.item.id}`} className="flex gap-4 p-4 transition hover:bg-mist/60">
                                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-mist">
                                    {m.item.imageUrl ? (
                                        <img src={imgUrl(m.item.imageUrl)} alt="" className="h-full w-full object-cover" />
                                    ) : (
                                        <div className="grid h-full place-items-center px-1 text-center text-[11px] font-semibold text-slate">
                                            {categoryLabel(m.item.category)}
                                        </div>
                                    )}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate font-semibold">{m.item.title}</p>
                                    <p className="truncate text-sm text-slate">{m.item.locationText}, {formatDate(m.item.eventDate)}</p>
                                    {m.reasons.length > 0 && <p className="mt-1 text-xs text-slate">{m.reasons.join(", ")}</p>}
                                </div>
                                <span className={`h-fit shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${labelStyle[m.label]}`}>
                  {m.label}
                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}