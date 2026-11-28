import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { CAMPUS, TILE_URL, TILE_ATTRIBUTION, pinIcon } from "../map";

export default function ItemsMap({ pins, selectedId = null, onSelect, className = "" }) {
    const elRef = useRef(null);
    const mapRef = useRef(null);
    const layerRef = useRef(null);
    const markersRef = useRef(new Map());
    const onSelectRef = useRef(onSelect);

    useEffect(() => { onSelectRef.current = onSelect; });

    useEffect(() => {
        const map = L.map(elRef.current, { center: [CAMPUS.lat, CAMPUS.lng], zoom: CAMPUS.zoom });
        L.tileLayer(TILE_URL, { attribution: TILE_ATTRIBUTION, maxZoom: 19 }).addTo(map);
        layerRef.current = L.layerGroup().addTo(map);
        mapRef.current = map;
        return () => { map.remove(); mapRef.current = null; layerRef.current = null; };
    }, []);

    // draw the markers
    useEffect(() => {
        const layer = layerRef.current;
        if (!layer) return;
        layer.clearLayers();
        markersRef.current.clear();
        pins.forEach((p) => {
            const marker = L.marker([p.latitude, p.longitude], {
                icon: pinIcon(p.type), title: p.title, alt: p.title, keyboard: true,
            }).on("click", () => onSelectRef.current?.(p)).addTo(layer);
            markersRef.current.set(p.id, { marker, pin: p });
        });
    }, [pins]);

    // highlight the selected marker
    useEffect(() => {
        markersRef.current.forEach(({ marker, pin }, id) => marker.setIcon(pinIcon(pin.type, id === selectedId)));
    }, [selectedId, pins]);

    // zoom to fit all pins
    useEffect(() => {
        const map = mapRef.current;
        if (!map || pins.length === 0) return;
        if (pins.length === 1) map.setView([pins[0].latitude, pins[0].longitude], 17);
        else map.fitBounds(L.latLngBounds(pins.map((p) => [p.latitude, p.longitude])), { padding: [40, 40], maxZoom: 18 });
    }, [pins]);

    return <div ref={elRef} role="region" aria-label="Map of reported items" className={`isolate ${className}`} />;
}