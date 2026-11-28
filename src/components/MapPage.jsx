import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errMsg } from "../api/axios";
import { categoryLabel, formatDate } from "../constants";
import Navbar from "../components/Navbar";
import Alert from "../components/Alert";
import Button from "../components/Button";
import ItemsMap from "../components/ItemsMap";
import Segmented from "../components/Segmented";
import { TypeBadge } from "../components/Badges";

const typeOptions = [["", "All"], ["LOST", "Lost"], ["FOUND", "Found"]];

export default function MapPage() {
    const [type, setType] = useState("");
    const [pins, setPins] = useState([]);
    const [selected, setSelected] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        setLoading(true); setSelected(null); setError("");
        api.get("/items/map", { params: type ? { type } : {} })
            .then(({ data }) => setPins(data))
            .catch((e) => setError(errMsg(e)))
            .finally(() => setLoading(false));
    }, [type]);

    return (
        <div className="min-h-screen">
            <Navbar />
            <main className="mx-auto max-w-5xl px-4 py-10">
                <h1 className="font-display text-3xl font-extrabold">Campus map</h1>
                <p className="mt-1 text-slate">See where items were lost or found. Select a pin for details.</p>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                    <Segmented legend="Type" name="maptype" value={type} options={typeOptions} onChange={setType} />
                    <p aria-live="polite" className="text-sm text-slate">
                        {loading ? "Loading…" : `${pins.length} ${pins.length === 1 ? "item" : "items"} on the map`}
                    </p>
                </div>

                <div className="mt-4"><Alert type="error">{error}</Alert></div>

                <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
                    <ItemsMap pins={pins} selectedId={selected?.id} onSelect={setSelected}
                              className="h-[55vh] overflow-hidden rounded-2xl ring-1 ring-line lg:h-[65vh]" />

                    <aside aria-live="polite" className="rounded-2xl bg-white p-5 ring-1 ring-line">
                        {selected ? (
                            <>
                                <TypeBadge type={selected.type} />
                                <h2 className="mt-3 font-display text-xl font-bold">{selected.title}</h2>
                                <p className="mt-1 text-sm text-slate">{categoryLabel(selected.category)}</p>
                                <p className="mt-3 text-sm font-semibold">{selected.locationText}</p>
                                <p className="text-sm text-slate">{formatDate(selected.eventDate)}</p>
                                <Link to={`/items/${selected.id}`} className="mt-5 block">
                                    <Button full>View details</Button>
                                </Link>
                            </>
                        ) : (
                            <p className="text-sm text-slate">
                                Select a pin to see the item. Items without a pinned location aren’t shown here, but you can still find them in{" "}
                                <Link to="/items" className="font-semibold text-ink underline underline-offset-4">Browse</Link>.
                            </p>
                        )}
                    </aside>
                </div>
            </main>
        </div>
    );
}