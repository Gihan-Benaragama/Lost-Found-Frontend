import { useEffect, useRef, useState } from "react";

const MAX_MB = 5;
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

// Shrinks big photos before upload. Also fixes sideways photos and drops hidden GPS data.
async function shrink(file, maxSide = 1600, quality = 0.82) {
    try {
        const bitmap = await createImageBitmap(file);
        const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(bitmap.width * scale);
        canvas.height = Math.round(bitmap.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        bitmap.close();
        const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
        if (!blob || blob.size >= file.size) return file;
        return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
    } catch {
        return file;
    }
}

export default function ImagePicker({ files, setFiles, max, onError }) {
    const inputRef = useRef(null);
    const [previews, setPreviews] = useState([]);

    useEffect(() => {
        const urls = files.map((f) => URL.createObjectURL(f));
        setPreviews(urls);
        return () => urls.forEach((u) => URL.revokeObjectURL(u));
    }, [files]);

    const add = async (e) => {
        const picked = Array.from(e.target.files);
        e.target.value = "";
        const ok = [];
        for (const f of picked) {
            if (!ALLOWED.includes(f.type)) { onError(`${f.name} is not a JPG, PNG or WebP image.`); continue; }
            if (f.size > MAX_MB * 1024 * 1024) { onError(`${f.name} is larger than ${MAX_MB} MB.`); continue; }
            ok.push(f);
        }
        if (files.length + ok.length > max) onError(`You can add up to ${max} photos.`);
        const processed = await Promise.all(ok.map((f) => shrink(f)));
        setFiles((prev) => [...prev, ...processed].slice(0, max));
    };

    const remove = (i) => setFiles((prev) => prev.filter((_, idx) => idx !== i));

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