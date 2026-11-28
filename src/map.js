import L from "leaflet";

const numberFromEnv = (value, fallback) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
};

export const CAMPUS = {
    lat: numberFromEnv(import.meta.env.VITE_CAMPUS_LAT, 0),
    lng: numberFromEnv(import.meta.env.VITE_CAMPUS_LNG, 0),
    zoom: numberFromEnv(import.meta.env.VITE_CAMPUS_ZOOM, 2),
};

export const TILE_URL =
    import.meta.env.VITE_MAP_TILE_URL ||
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";

export const TILE_ATTRIBUTION =
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

export function pinIcon(type, selected = false) {
    const kind = type === "FOUND" ? "found" : "lost";
    const active = selected ? " pin-selected" : "";
    const label = kind === "found" ? "F" : "L";

    return L.divIcon({
        className: "pin-wrap",
        html: `<span class="pin pin-${kind}${active}"><b>${label}</b></span>`,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
    });
}
