
import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api, { errMsg } from "../api/axios";
import { categories } from "../constants";
import { inputCls, labelCls } from "../ui";
import Navbar from "../components/Navbar";
import ItemCard from "../components/ItemCard";
import Alert from "../components/Alert";
import Button from "../components/Button";
import Segmented from "../components/Segmented";

const typeOptions = [
    ["", "All"],
    ["LOST", "Lost"],
    ["FOUND", "Found"]
];

const sortOptions = [
    ["newest", "Newest first"],
    ["oldest", "Oldest first"],
    ["event", "Most recent date"],
    ["nearest", "Nearest to me"]
];

const radiusOptions = [
    ["", "Anywhere"],
    ["500", "Within 500 m"],
    ["1000", "Within 1 km"],
    ["2000", "Within 2 km"]
];

export default function ItemFeed() {
    const [params, setParams] = useSearchParams();

    const q = params.get("q") || "";
    const type = params.get("type") || "";
    const category = params.get("category") || "";
    const from = params.get("from") || "";
    const to = params.get("to") || "";
    const sort = params.get("sort") || "newest";

    const radius = params.get("radius") || "";
    const needsLocation = sort === "nearest" || Boolean(radius);

    const filtersActive = Boolean(q || type || category || from || to || radius);

    const [coords, setCoords] = useState(null);
    const [locMsg, setLocMsg] = useState("");

    const [searchText, setSearchText] = useState(q);
    const [items, setItems] = useState([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(0);
    const [hasMore, setHasMore] = useState(false);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState("");

    // Change one or more filters in the URL.
    const update = (changes) =>
        setParams(
            (prev) => {
                const next = new URLSearchParams(prev);

                Object.entries(changes).forEach(([key, value]) => {
                    if (value) {
                        next.set(key, value);
                    } else {
                        next.delete(key);
                    }
                });

                return next;
            },
            { replace: true }
        );

    useEffect(() => {
        setSearchText(q);
    }, [q]);

    // Wait for the user to stop typing before searching.
    useEffect(() => {
        if (searchText === q) return;

        const t = setTimeout(() => {
            update({ q: searchText.trim() });
        }, 350);

        return () => clearTimeout(t);
    }, [searchText]); // eslint-disable-line react-hooks/exhaustive-deps

    // Ask for the user's location only when they choose a distance feature.
    useEffect(() => {
        if (!needsLocation || coords) return;

        let cancelled = false;

        const fail = () => {
            if (cancelled) return;

            setLocMsg(
                "We couldn’t get your location, so results are sorted by newest. Allow location access in your browser to use distance features."
            );

            update({
                sort: sort === "nearest" ? "" : sort,
                radius: ""
            });
        };

        if (!navigator.geolocation) {
            fail();
            return () => {
                cancelled = true;
            };
        }

        setLocMsg("Finding your location…");

        navigator.geolocation.getCurrentPosition(
            (pos) => {
                if (cancelled) return;

                setCoords({
                    lat: pos.coords.latitude,
                    lng: pos.coords.longitude
                });

                setLocMsg("");
            },
            fail,
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 60000
            }
        );

        return () => {
            cancelled = true;
        };
    }, [needsLocation, coords]); // eslint-disable-line react-hooks/exhaustive-deps

    // Load results whenever filters or location change.
    const queryKey = params.toString();

    const loadKey = `${queryKey}|${
        needsLocation && coords ? `${coords.lat},${coords.lng}` : ""
    }`;

    const latestKey = useRef(loadKey);

    const buildQuery = (pageNumber) => {
        const qs = new URLSearchParams(queryKey);

        if (needsLocation && coords) {
            qs.set("lat", coords.lat.toFixed(5));
            qs.set("lng", coords.lng.toFixed(5));
        }

        qs.set("page", String(pageNumber));
        qs.set("size", "12");

        return qs.toString();
    };

    useEffect(() => {
        latestKey.current = loadKey;

        setLoading(true);
        setError("");

        if (needsLocation && !coords) return;

        api.get(`/items?${buildQuery(0)}`)
            .then(({ data }) => {
                if (latestKey.current !== loadKey) return;

                setItems(data.content);
                setTotal(data.totalElements);
                setPage(0);
                setHasMore(data.totalPages > 1);
            })
            .catch((e) => {
                if (latestKey.current === loadKey) {
                    setError(errMsg(e));
                }
            })
            .finally(() => {
                if (latestKey.current === loadKey) {
                    setLoading(false);
                }
            });
    }, [loadKey]); // eslint-disable-line react-hooks/exhaustive-deps

    // Load the next page.
    const loadMore = async () => {
        const key = loadKey;

        setLoadingMore(true);

        try {
            const { data } = await api.get(`/items?${buildQuery(page + 1)}`);

            if (latestKey.current !== key) return;

            setItems((prev) => {
                const seen = new Set(prev.map((item) => item.id));

                return [
                    ...prev,
                    ...data.content.filter((item) => !seen.has(item.id))
                ];
            });

            setPage(page + 1);
            setHasMore(page + 2 < data.totalPages);
        } catch (e) {
            if (latestKey.current === key) {
                setError(errMsg(e));
            }
        } finally {
            setLoadingMore(false);
        }
    };

    // Clear all filters.
    const clearFilters = () => {
        setSearchText("");
        setParams(sort !== "newest" ? { sort } : {}, { replace: true });
    };

    return (
        <div className="min-h-screen">
            <Navbar />

            <main className="mx-auto max-w-5xl px-4 py-10">
                <h1 className="font-display text-3xl font-extrabold">
                    Lost and found
                </h1>

                <p className="mt-1 text-slate">
                    Items reported around campus that are still waiting for their owner.
                </p>

                <form
                    role="search"
                    onSubmit={(e) => e.preventDefault()}
                    className="mt-6 space-y-4"
                >
                    <div>
                        <label htmlFor="search" className="sr-only">
                            Search items
                        </label>

                        <input
                            id="search"
                            type="search"
                            className={inputCls}
                            placeholder="Search by name, description, place or category"
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                        />
                    </div>

                    <Segmented
                        legend="Type"
                        name="type"
                        value={type}
                        options={typeOptions}
                        onChange={(v) => update({ type: v })}
                    />

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <div>
                            <label htmlFor="category" className={labelCls}>
                                Category
                            </label>

                            <select
                                id="category"
                                className={inputCls}
                                value={category}
                                onChange={(e) => update({ category: e.target.value })}
                            >
                                <option value="">All categories</option>

                                {categories.map(([value, label]) => (
                                    <option key={value} value={value}>
                                        {label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label htmlFor="from" className={labelCls}>
                                From date
                            </label>

                            <input
                                id="from"
                                type="date"
                                className={inputCls}
                                value={from}
                                max={to || undefined}
                                onChange={(e) => update({ from: e.target.value })}
                            />
                        </div>

                        <div>
                            <label htmlFor="to" className={labelCls}>
                                To date
                            </label>

                            <input
                                id="to"
                                type="date"
                                className={inputCls}
                                value={to}
                                min={from || undefined}
                                onChange={(e) => update({ to: e.target.value })}
                            />
                        </div>

                        <div>
                            <label htmlFor="sort" className={labelCls}>
                                Sort by
                            </label>

                            <select
                                id="sort"
                                className={inputCls}
                                value={sort}
                                onChange={(e) => update({ sort: e.target.value })}
                            >
                                {sortOptions.map(([value, label]) => (
                                    <option key={value} value={value}>
                                        {label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label htmlFor="radius" className={labelCls}>
                                Distance from me
                            </label>

                            <select
                                id="radius"
                                className={inputCls}
                                value={radius}
                                onChange={(e) => update({ radius: e.target.value })}
                            >
                                {radiusOptions.map(([value, label]) => (
                                    <option key={value} value={value}>
                                        {label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </form>

                <div className="mb-4 mt-6 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <p aria-live="polite" className="text-sm text-slate">
                            {loading
                                ? "Searching…"
                                : `${total} ${total === 1 ? "item" : "items"} found`}
                        </p>

                        <Link
                            to="/map"
                            className="text-sm font-semibold underline underline-offset-4"
                        >
                            View on map
                        </Link>
                    </div>

                    {filtersActive && (
                        <button
                            onClick={clearFilters}
                            className="text-sm font-semibold underline underline-offset-4 hover:text-ink-soft"
                        >
                            Clear filters
                        </button>
                    )}
                </div>

                {locMsg && (
                    <p role="status" className="mb-4 text-sm text-slate">
                        {locMsg}
                    </p>
                )}

                <Alert type="error">{error}</Alert>

                <div
                    className={`grid gap-6 transition-opacity sm:grid-cols-2 lg:grid-cols-3 ${
                        loading && items.length ? "opacity-50" : ""
                    }`}
                >
                    {loading && items.length === 0 &&
                        Array.from({ length: 6 }).map((_, i) => (
                            <div
                                key={i}
                                className="overflow-hidden rounded-2xl bg-white ring-1 ring-line"
                            >
                                <div className="skeleton aspect-[4/3] !rounded-none" />

                                <div className="space-y-2 p-4">
                                    <div className="skeleton h-5 w-2/3" />
                                    <div className="skeleton h-4 w-1/2" />
                                </div>
                            </div>
                        ))}

                    {items.map((item) => (
                        <ItemCard key={item.id} item={item} />
                    ))}
                </div>

                {!loading && items.length === 0 && !error && (
                    filtersActive ? (
                        <div className="rounded-2xl bg-white px-6 py-14 text-center ring-1 ring-line">
                            <p className="font-display text-xl font-bold">
                                No items match your search
                            </p>

                            <p className="mt-1 text-slate">
                                Try fewer words, or remove a filter.
                            </p>

                            <div className="mt-5">
                                <Button variant="ghost" onClick={clearFilters}>
                                    Clear filters
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="rounded-2xl bg-white px-6 py-14 text-center ring-1 ring-line">
                            <p className="font-display text-xl font-bold">
                                Nothing reported yet
                            </p>

                            <p className="mt-1 text-slate">
                                Lost or found something? Be the first to report it.
                            </p>

                            <div className="mt-5 flex justify-center gap-3">
                                <Link to="/report?type=lost">
                                    <Button variant="ghost">I lost something</Button>
                                </Link>

                                <Link to="/report?type=found">
                                    <Button>I found something</Button>
                                </Link>
                            </div>
                        </div>
                    )
                )}

                {hasMore && (
                    <div className="mt-8 text-center">
                        <Button
                            variant="ghost"
                            busy={loadingMore}
                            onClick={loadMore}
                        >
                            {loadingMore ? "Loading…" : "Load more"}
                        </Button>
                    </div>
                )}
            </main>
        </div>
    );
}
