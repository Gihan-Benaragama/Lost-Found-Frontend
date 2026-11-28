import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api, { errMsg } from "../api/axios";
import { useToast } from "../components/Toast";
import Navbar from "../components/Navbar";
import Alert from "../components/Alert";
import ItemForm from "../components/ItemForm";
import { imgUrl } from "../constants";

export default function EditItem() {
    const { id } = useParams();
    const navigate = useNavigate();
    const toast = useToast();
    const [item, setItem] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        api.get(`/items/${id}`).then(({ data }) => setItem(data)).catch((e) => setError(errMsg(e)));
    }, [id]);

    const removePhoto = async (img) => {
        try {
            await api.delete(`/items/${id}/images/${img.id}`);
            setItem((prev) => ({ ...prev, images: prev.images.filter((i) => i.id !== img.id) }));
            toast("Photo removed.");
        } catch (e) {
            toast(errMsg(e), "error");
        }
    };

    const submit = async ({ data, files }) => {
        await api.put(`/items/${id}`, data);
        if (files.length) {
            const fd = new FormData();
            files.forEach((f) => fd.append("images", f));
            await api.post(`/items/${id}/images`, fd);
        }
        toast("Changes saved.");
        navigate(`/items/${id}`);
    };

    return (
        <div className="min-h-screen">
            <Navbar />
            <main className="mx-auto max-w-2xl px-4 py-10">
                <h1 className="font-display text-3xl font-extrabold">Edit post</h1>
                <div className="mt-6"><Alert type="error">{error}</Alert></div>

                {item && (
                    <>
                        {item.images.length > 0 && (
                            <div className="mb-8">
                                <p className="mb-3 text-sm font-semibold">Current photos</p>
                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                    {item.images.map((img, i) => (
                                        <div key={img.id} className="relative aspect-square overflow-hidden rounded-xl ring-1 ring-line">
                                            <img src={imgUrl(img.url)} alt={`Current photo ${i + 1}`} className="h-full w-full object-cover" />
                                            <button type="button" onClick={() => removePhoto(img)} aria-label={`Delete photo ${i + 1}`}
                                                    className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-coral text-sm font-bold text-white hover:brightness-110">
                                                ×
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <ItemForm
                            lockType
                            existingCount={item.images.length}
                            initial={{
                                type: item.type,
                                title: item.title,
                                category: item.category,
                                description: item.description,
                                eventDate: item.eventDate,
                                eventTime: (item.eventTime || "").slice(0, 5),
                                locationText: item.locationText,
                                foundHandling: item.foundHandling || "WITH_FINDER",
                                latitude: item.latitude,
                                longitude: item.longitude,
                                questions: item.questions,
                            }}
                            submitLabel="Save changes"
                            busyLabel="Saving…"
                            onSubmit={submit}
                        />
                    </>
                )}
            </main>
        </div>
    );
}