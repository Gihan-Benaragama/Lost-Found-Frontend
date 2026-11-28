
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api, { errMsg } from "../api/axios";
import { useToast } from "../components/Toast";
import Navbar from "../components/Navbar";
import Alert from "../components/Alert";
import Button from "../components/Button";
import { StatusBadge, TypeBadge, ClaimBadge } from "../components/Badges";
import { categoryLabel, formatDate, formatTime, imgUrl } from "../constants";
import MatchList from "../components/MatchList";
const ItemsMap = lazy(() => import("../components/ItemsMap"));

export default function ItemDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const toast = useToast();

    const [item, setItem] = useState(null);
    const [error, setError] = useState("");
    const [active, setActive] = useState(0);
    const [busy, setBusy] = useState(false);

    // My claims
    const [myClaims, setMyClaims] = useState([]);

    useEffect(() => {
        api.get(`/items/${id}`)
            .then(({ data }) => setItem(data))
            .catch((e) => setError(errMsg(e)));
    }, [id]);

    // Fetch my claims for this found item
    useEffect(() => {
        if (!item || item.type !== "FOUND" || item.mine) return;

        api.get("/claims/mine", { params: { itemId: item.id } })
            .then(({ data }) => setMyClaims(data))
            .catch(() => {});
    }, [item?.id]); // eslint-disable-line react-hooks/exhaustive-deps

    const setStatus = async (status) => {
        setBusy(true);

        try {
            const { data } = await api.patch(
                `/items/${id}/status`,
                null,
                { params: { status } }
            );

            setItem(data);
            toast(status === "CLOSED" ? "Post closed." : "Post reopened.");

        } catch (e) {
            toast(errMsg(e), "error");
        } finally {
            setBusy(false);
        }
    };

    const remove = async () => {
        if (!window.confirm("Delete this post and its photos? This can’t be undone.")) {
            return;
        }

        try {
            await api.delete(`/items/${id}`);
            toast("Post deleted.");
            navigate("/items");

        } catch (e) {
            toast(errMsg(e), "error");
        }
    };

    const handling =
        item?.type === "FOUND"
            ? item.foundHandling === "SECURITY_OFFICE"
                ? "Handed to the security office"
                : "Kept safe by the finder"
            : null;

    // Memoize map pins to prevent unnecessary map re-centering.
    const detailPins = useMemo(
        () =>
            item && item.latitude != null
                ? [
                    {
                        id: item.id,
                        type: item.type,
                        title: item.title,
                        latitude: item.latitude,
                        longitude: item.longitude
                    }
                ]
                : [],
        [item]
    );

    // Claim information
    const activeClaim = myClaims.find((c) =>
        ["PENDING", "APPROVED", "COMPLETED"].includes(c.status)
    );

    const lastRejected = myClaims.find(
        (c) => c.status === "REJECTED"
    );

    const attemptsLeft = 3 - myClaims.length;

    return (
        <div className="min-h-screen">
            <Navbar />

            <main className="mx-auto max-w-5xl px-4 py-8">
                <Link
                    to="/items"
                    className="text-sm font-semibold underline-offset-4 hover:underline"
                >
                    Back to all items
                </Link>

                <div className="mt-6">
                    <Alert type="error">{error}</Alert>
                </div>

                {!item && !error && (
                    <div className="grid gap-8 lg:grid-cols-2">
                        <div className="skeleton aspect-[4/3]" />

                        <div className="space-y-3">
                            <div className="skeleton h-9 w-2/3" />
                            <div className="skeleton h-4 w-1/2" />
                            <div className="skeleton h-24" />
                        </div>
                    </div>
                )}

                {item && (
                    <div className="grid gap-8 lg:grid-cols-2">

                        {/* Left column - Images */}
                        <div>
                            <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-white ring-1 ring-line">
                                {item.images.length > 0 ? (
                                    <img
                                        src={imgUrl(item.images[active].url)}
                                        alt={item.title}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <div className="grid h-full place-items-center font-semibold text-slate">
                                        No photo added
                                    </div>
                                )}
                            </div>

                            {item.images.length > 1 && (
                                <div className="mt-3 grid grid-cols-4 gap-3">
                                    {item.images.map((img, i) => (
                                        <button
                                            key={img.id}
                                            onClick={() => setActive(i)}
                                            aria-label={`Show photo ${i + 1}`}
                                            aria-current={i === active}
                                            className={`aspect-square overflow-hidden rounded-xl ring-2 transition ${
                                                i === active
                                                    ? "ring-ink"
                                                    : "ring-transparent hover:ring-line"
                                            }`}
                                        >
                                            <img
                                                src={imgUrl(img.url)}
                                                alt=""
                                                className="h-full w-full object-cover"
                                            />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Right column - Item details */}
                        <div>
                            <div className="flex items-center gap-3">
                                <TypeBadge type={item.type} />
                                <StatusBadge status={item.status} />
                            </div>

                            <h1 className="mt-3 font-display text-3xl font-extrabold">
                                {item.title}
                            </h1>

                            <p className="mt-4 max-w-prose whitespace-pre-line text-slate">
                                {item.description}
                            </p>

                            <dl className="mt-6 grid grid-cols-[110px_1fr] gap-x-4 gap-y-3 border-t border-line pt-6 text-sm">

                                <dt className="text-slate">Category</dt>
                                <dd className="font-semibold">
                                    {categoryLabel(item.category)}
                                </dd>

                                <dt className="text-slate">
                                    {item.type === "FOUND" ? "Found at" : "Lost at"}
                                </dt>
                                <dd className="font-semibold">
                                    {item.locationText}
                                </dd>

                                <dt className="text-slate">When</dt>
                                <dd className="font-semibold">
                                    {formatDate(item.eventDate)}
                                    {item.eventTime
                                        ? `, ${formatTime(item.eventTime)}`
                                        : ""}
                                </dd>

                                {handling && (
                                    <>
                                        <dt className="text-slate">Now</dt>
                                        <dd className="font-semibold">
                                            {handling}
                                        </dd>
                                    </>
                                )}

                                <dt className="text-slate">Reported by</dt>
                                <dd className="font-semibold">
                                    {item.postedByName}
                                </dd>
                            </dl>

                            {/* Map */}
                            {item.latitude != null && item.longitude != null && (
                                <div className="mt-6">
                                    <Suspense
                                        fallback={
                                            <div
                                                role="status"
                                                className="h-56 animate-pulse rounded-xl bg-mist"
                                            />
                                        }
                                    >
                                        <ItemsMap
                                            pins={detailPins}
                                            className="h-56 overflow-hidden rounded-xl ring-1 ring-line"
                                        />
                                    </Suspense>

                                    <a
                                        href={`https://www.openstreetmap.org/?mlat=${item.latitude}&mlon=${item.longitude}#map=18/${item.latitude}/${item.longitude}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="mt-2 inline-block text-sm font-semibold underline underline-offset-4"
                                    >
                                        Open in OpenStreetMap
                                    </a>
                                </div>
                            )}

                            {/* Claim section */}
                            {item.type === "FOUND" && !item.mine && (
                                <div className="mt-8 border-t border-line pt-6">

                                    {activeClaim ? (
                                        <div>
                                            <p className="mb-3 flex items-center gap-3 text-sm">
                                                Your claim:
                                                <ClaimBadge status={activeClaim.status} />
                                            </p>

                                            <Link to={`/claims/${activeClaim.id}`}>
                                                <Button>
                                                    View your claim
                                                </Button>
                                            </Link>
                                        </div>
                                    ) : item.claimable ? (
                                        <div>
                                            <p className="mb-3 text-sm text-slate">
                                                Is this yours? Answer a few questions that only the owner would know.
                                            </p>

                                            {lastRejected && (
                                                <p className="mb-3 text-sm font-medium text-coral">
                                                    Your last claim was rejected
                                                    {lastRejected.decisionNote
                                                        ? `: ${lastRejected.decisionNote}`
                                                        : "."}{" "}

                                                    {attemptsLeft > 0
                                                        ? `You have ${attemptsLeft} ${attemptsLeft === 1 ? "attempt" : "attempts"} left.`
                                                        : ""}
                                                </p>
                                            )}

                                            {attemptsLeft > 0 ? (
                                                <Link to={`/items/${item.id}/claim`}>
                                                    <Button>
                                                        This is mine
                                                    </Button>
                                                </Link>
                                            ) : (
                                                <p className="text-sm text-slate">
                                                    You have used all 3 attempts for this item.
                                                </p>
                                            )}
                                        </div>
                                    ) : (
                                        <p className="text-sm text-slate">
                                            {item.status === "CLAIMED"
                                                ? "A claim on this item is being handled."
                                                : item.status === "RETURNED"
                                                    ? "This item has been returned to its owner."
                                                    : "This item cannot be claimed right now."}
                                        </p>
                                    )}
                                </div>
                            )}

                            {/* Manage item */}
                            {item.canManage && (
                                <div className="mt-8 flex flex-wrap gap-3 border-t border-line pt-6">

                                    {item.status === "OPEN" && (
                                        <Link to={`/items/${item.id}/edit`}>
                                            <Button variant="ghost">
                                                Edit post
                                            </Button>
                                        </Link>
                                    )}

                                    {item.status === "OPEN" && (
                                        <Button
                                            variant="ghost"
                                            busy={busy}
                                            onClick={() => setStatus("CLOSED")}
                                        >
                                            Close post
                                        </Button>
                                    )}

                                    {item.status === "CLOSED" && (
                                        <Button
                                            variant="ghost"
                                            busy={busy}
                                            onClick={() => setStatus("OPEN")}
                                        >
                                            Reopen post
                                        </Button>
                                    )}

                                    <Button
                                        variant="danger"
                                        onClick={remove}
                                    >
                                        Delete
                                    </Button>
                                </div>
                            )}

                            {/* Verification questions */}
                            {item.canManage && item.questions?.length > 0 && (
                                <div className="mt-6 rounded-xl bg-white p-4 ring-1 ring-line">
                                    <p className="text-sm font-semibold">
                                        Verification questions
                                    </p>

                                    <p className="mb-3 text-xs text-slate">
                                        Only you and admins can see these answers.
                                    </p>

                                    <dl className="space-y-2 text-sm">
                                        {item.questions.map((q, i) => (
                                            <div key={i}>
                                                <dt className="text-slate">
                                                    {q.question}
                                                </dt>

                                                <dd className="font-semibold">
                                                    {q.answer}
                                                </dd>
                                            </div>
                                        ))}
                                    </dl>
                                </div>
                            )}
                            {item.canManage && item.status === "OPEN" && <MatchList itemId={item.id} type={item.type} />}

                            {/* Review claims link */}
                            {item.mine && item.type === "FOUND" && (
                                <Link
                                    to="/claims"
                                    className="mt-4 inline-block text-sm font-semibold underline underline-offset-4"
                                >
                                    Review claims on your items
                                </Link>
                            )}

                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
