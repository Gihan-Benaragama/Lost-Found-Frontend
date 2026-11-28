import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Client } from "@stomp/stompjs";
import api from "../api/axios";
import { WS_URL } from "../constants";
import { useAuth } from "./AuthContext";
import { useToast } from "../components/Toast";

const Ctx = createContext({ unread: 0, version: 0, refresh: () => {} });
export const useNotifications = () => useContext(Ctx);

export function NotificationProvider({ children }) {
    const { user } = useAuth();
    const toast = useToast();
    const [unread, setUnread] = useState(0);
    const [version, setVersion] = useState(0); // goes up every time a live notification arrives

    const refresh = useCallback(() => {
        api.get("/notifications/unread-count")
            .then(({ data }) => setUnread(data.count))
            .catch(() => {});
    }, []);

    useEffect(() => {
        if (!user) { setUnread(0); return; }
        refresh();

        const client = new Client({
            brokerURL: WS_URL,
            reconnectDelay: 5000,
            heartbeatIncoming: 10000,
            heartbeatOutgoing: 10000,
        });

        // read the newest token on every (re)connect
        client.beforeConnect = () => {
            client.connectHeaders = { Authorization: `Bearer ${localStorage.getItem("accessToken") || ""}` };
        };

        client.onConnect = () => {
            client.subscribe("/user/queue/notifications", (frame) => {
                toast(frame.body);          // the server sends just the title
                refresh();
                setVersion((v) => v + 1);
            });
        };

        // an expired token makes the connection fail: this normal API call refreshes the token, and the next reconnect uses it
        client.onStompError = () => { refresh(); };

        client.activate();
        return () => { client.deactivate(); };
    }, [user?.id, refresh, toast]); // eslint-disable-line react-hooks/exhaustive-deps

    return <Ctx.Provider value={{ unread, version, refresh }}>{children}</Ctx.Provider>;
}