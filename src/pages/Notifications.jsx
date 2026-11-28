import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errMsg } from "../api/axios";
import { formatDateTime } from "../constants";
import { useNotifications } from "../context/NotificationContext";
import { useToast } from "../components/Toast";
import Navbar from "../components/Navbar";
import Alert from "../components/Alert";
import Button from "../components/Button";

export default function Notifications() {
  const { refresh, version, unread } = useNotifications();
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [emailOn, setEmailOn] = useState(null);

  const load = useCallback(async (nextPage) => {
    try {
      const { data } = await api.get(`/notifications?page=${nextPage}&size=20`);
      setError("");
      setItems((previous) => (
        nextPage === 0 || !previous
          ? data.content
          : [...previous, ...data.content.filter((item) => !previous.some((old) => old.id === item.id))]
      ));
      setPage(nextPage);
      setHasMore(nextPage + 1 < data.totalPages);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    load(0);
  }, [load, version]);

  useEffect(() => {
    api.get("/notifications/preferences")
      .then(({ data }) => setEmailOn(data.emailEnabled))
      .catch((err) => setError(errMsg(err)));
  }, []);

  const open = async (notification) => {
    if (notification.seen) return;
    setItems((list) => list.map((item) => (
      item.id === notification.id ? { ...item, seen: true } : item
    )));
    try {
      await api.post(`/notifications/${notification.id}/read`);
      refresh();
    } catch (err) {
      setItems((list) => list.map((item) => (
        item.id === notification.id ? { ...item, seen: false } : item
      )));
      toast(errMsg(err), "error");
    }
  };

  const readAll = async () => {
    try {
      await api.post("/notifications/read-all");
      setItems((list) => list.map((item) => ({ ...item, seen: true })));
      refresh();
      toast("All caught up.");
    } catch (err) {
      toast(errMsg(err), "error");
    }
  };

  const toggleEmail = async (event) => {
    const previous = emailOn;
    const next = event.target.checked;
    setEmailOn(next);
    try {
      await api.put("/notifications/preferences", { emailEnabled: next });
      toast(next ? "Email alerts turned on." : "Email alerts turned off.");
    } catch (err) {
      setEmailOn(previous);
      toast(errMsg(err), "error");
    }
  };

  const more = () => {
    setLoadingMore(true);
    load(page + 1);
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-extrabold">Notifications</h1>
            <p className="mt-1 text-slate">{unread > 0 ? `${unread} unread` : "You’re all caught up."}</p>
          </div>
          {unread > 0 && (
            <Button variant="ghost" className="!py-1.5 text-sm" onClick={readAll}>
              Mark all as read
            </Button>
          )}
        </div>

        {emailOn !== null && (
          <label className="mt-6 flex cursor-pointer items-center gap-3 rounded-xl bg-white p-4 ring-1 ring-line">
            <input
              type="checkbox"
              role="switch"
              checked={emailOn}
              onChange={toggleEmail}
              className="h-5 w-5 accent-ink"
            />
            <span>
              <span className="block text-sm font-semibold">Email me about matches and claims</span>
              <span className="block text-xs text-slate">You always get these here in the app.</span>
            </span>
          </label>
        )}

        <div className="mt-6"><Alert type="error">{error}</Alert></div>

        {items === null && !error && (
          <div className="space-y-3">
            {[0, 1, 2, 3].map((index) => <div key={index} className="skeleton h-20" />)}
          </div>
        )}

        {items && items.length === 0 && (
          <div className="rounded-2xl bg-white px-6 py-14 text-center ring-1 ring-line">
            <p className="font-display text-xl font-bold">No notifications yet</p>
            <p className="mt-1 text-slate">We’ll tell you here when an item matches yours or someone claims one.</p>
          </div>
        )}

        {items && items.length > 0 && (
          <ul className="divide-y divide-line overflow-hidden rounded-2xl bg-white ring-1 ring-line">
            {items.map((notification) => (
              <li key={notification.id}>
                <Link
                  to={notification.link || "/notifications"}
                  onClick={() => open(notification)}
                  className={`flex gap-3 border-l-4 p-4 transition hover:bg-mist/60 ${
                    notification.seen ? "border-transparent" : "border-signal"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`mt-2 h-2 w-2 shrink-0 rounded-full ${
                      notification.seen ? "bg-transparent" : "bg-ink"
                    }`}
                  />
                  <span className="min-w-0 flex-1">
                    {!notification.seen && <span className="sr-only">Unread: </span>}
                    <span className={`block ${notification.seen ? "font-medium" : "font-bold"}`}>
                      {notification.title}
                    </span>
                    <span className="mt-0.5 block text-sm text-slate">{notification.message}</span>
                    <span className="mt-1 block text-xs text-slate">
                      {formatDateTime(notification.createdAt)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        {hasMore && (
          <div className="mt-8 text-center">
            <Button variant="ghost" busy={loadingMore} onClick={more}>
              {loadingMore ? "Loading…" : "Load more"}
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
