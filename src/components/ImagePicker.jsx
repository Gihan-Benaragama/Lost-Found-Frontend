import { useEffect, useRef, useState } from "react";

const MAX_MB = 5;
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

export default function ImagePicker({ files, setFiles, max, onError }) {
    const inputRef = useRef(null);
    const [previews, setPreviews] = useState([]);

    useEffect(() => {
        const urls = files.map((f) => URL.createObjectURL(f));
        setPreviews(urls);
        return () => urls.forEach((u) => URL.revokeObjectURL(u));
    }, [files]);

    const add = (e) => {
        const picked = Array.from(e.target.files);
        e.target.value = "";
        const ok = [];
        for (const f of picked) {
            if (!ALLOWED.includes(f.type)) { onError(`${f.name} is not a JPG, PNG or WebP image.`); continue; }
            if (f.size > MAX_MB * 1024 * 1024) { onError(`${f.name} is larger than ${MAX_MB} MB.`); continue; }
            ok.push(f);
        }
        const next = [...files, ...ok];
        if (next.length > max) onError(`You can add up to ${max} photos.`);
        setFiles(next.slice(0, max));
    };

    const remove = (i) => setFiles(files.filter((_, idx) => idx !== i));

    return (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {previews.map((src, i) => (
                <div key={src} className="relative aspect-square overflow-hidden rounded-xl ring-1 ring-line">
                    <img src={src} alt={`Selected photo ${i + 1}`} className="h-full w-full object-cover" />
                    <button type="button" onClick={() => remove(i)} aria-label={`Remove photo ${i + 1}`}
                            className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-ink/80 text-sm font-bold text-white hover:bg-ink">
                        ×
                    </button>
                </div>
            ))}
            {files.length < max && (
                <button type="button" onClick={() => inputRef.current.click()}
                        className="grid aspect-square place-items-center rounded-xl border-2 border-dashed border-line bg-white text-sm font-semibold text-slate transition hover:border-ink hover:text-ink">
                    Add photo
                </button>
            )}
            <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple
                   onChange={add} className="sr-only" tabIndex={-1} />
        </div>
    );
}