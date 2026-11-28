import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { CAMPUS, TILE_URL, TILE_ATTRIBUTION, pinIcon } from "../map";
import Button from "./Button";

const round = (n) => Math.round(n * 1e6) / 1e6;

export default function LocationPicker({ value, onChange, type = "LOST" }) {
    const elRef = useRef(null);
    const mapRef = useRef(null);
    const markerRef = useRef(null);
    const onChangeRef = useRef(onChange);
    const [note, setNote] = useState("");
    const [finding, setFinding] = useState(false);

    useEffect(() => { onChangeRef.current = onChange; });

    // create the map once
    useEffect(() => {
        const map = L.map(elRef.current, {
            center: value ? [value.lat, value.lng] : [CAMPUS.lat, CAMPUS.lng],
            zoom: value ? 18 : CAMPUS.zoom,
        });
        L.tileLayer(TILE_URL, { attribution: TILE_ATTRIBUTION, maxZoom: 19 }).addTo(map);
        map.on("click", (e) => onChangeRef.current({ lat: round(e.latlng.lat), lng: round(e.latlng.lng) }));
        mapRef.current = map;
        return () => { map.remove(); mapRef.current = null; markerRef.current = null; };
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    // keep the pin in sync with the value
    useEffect(() => {
        const map = mapRef.current;
        if (!map) return;
        if (!value) {
            markerRef.current?.remove();
            markerRef.current = null;
            return;
        }
        const ll = [value.lat, value.lng];
        if (!markerRef.current) {
            const marker = L.marker(ll, { draggable: true, icon: pinIcon(type), alt: "Selected location" }).addTo(map);
            marker.on("dragend", (e) => {
                const p = e.target.getLatLng();
                onChangeRef.current({ lat: round(p.lat), lng: round(p.lng) });
            });
            markerRef.current = marker;
        } else {
            markerRef.current.setLatLng(ll);
            markerRef.current.setIcon(pinIcon(type));
        }
    }, [value, type]);

    const useMyLocation = () => {
        if (!navigator.geolocation) { setNote("Your browser can’t share your location. Tap the map instead."); return; }
        setFinding(true); setNote("");
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const p = { lat: round(pos.coords.latitude), lng: round(pos.coords.longitude) };
                onChange(p);
                mapRef.current?.setView([p.lat, p.lng], 18);
                setFinding(false);
            },
            () => {
                setNote("Location access was blocked. You can still tap the map to place the pin.");
                setFinding(false);
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    };

    return (
        <div>
            <div ref={elRef} role="region" aria-label="Map for choosing the location"
                 className="isolate h-72 overflow-hidden rounded-xl ring-1 ring-line" />
            <div className="mt-3 flex flex-wrap items-center gap-3">
                <Button type="button" variant="ghost" busy={finding} onClick={useMyLocation} className="!py-1.5 text-sm">
                    {finding ? "Finding you…" : "Use my current location"}
                </Button>
                {value && (
                    <button type="button" onClick={() => onChange(null)}
                            className="text-sm font-semibold underline underline-offset-4">
                        Remove pin
                    </button>
                )}
                <p className="text-sm text-slate" aria-live="polite">
                    {note || (value ? "Drag the pin to adjust it." : "Tap the map to drop a pin.")}
                </p>
            </div>
        </div>
    );
}