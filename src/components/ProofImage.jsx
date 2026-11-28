import { useEffect, useState } from "react";
import api from "../api/axios";

export default function ProofImage({ url, label }) {
    const [src, setSrc] = useState(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        let objectUrl;
        let cancelled = false;
        api.get(url, { responseType: "blob" })
            .then(({ data }) => {
                if (cancelled) return;
                objectUrl = URL.createObjectURL(data);
                setSrc(objectUrl);
            })
            .catch(() => { if (!cancelled) setFailed(true); });
        return () => {
            cancelled = true;
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
    }, [url]);

    if (failed) {
        return <div className="grid aspect-square place-items-center rounded-xl bg-mist text-xs text-slate">Could not load</div>;
    }
    if (!src) return <div className="skeleton aspect-square" />;
    return (
        <a href={src} target="_blank" rel="noreferrer" aria-label={`Open ${label}`}
           className="block aspect-square overflow-hidden rounded-xl ring-1 ring-line">
            <img src={src} alt={label} className="h-full w-full object-cover" />
        </a>
    );
}