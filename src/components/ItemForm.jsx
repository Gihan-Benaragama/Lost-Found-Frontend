import { useState } from "react";
import { errMsg } from "../api/axios";
import { categories, todayISO } from "../constants";
import { inputCls, labelCls } from "../ui";
import Alert from "./Alert";
import Button from "./Button";
import Field from "./Field";
import ImagePicker from "./ImagePicker";
import LocationPicker from "./LocationPicker";

const MAX_PHOTOS = 4;
const MAX_QUESTIONS = 3;
const emptyQuestion = () => ({ question: "", answer: "" });

function Choice({ name, value, checked, onChange, title, hint }) {
    return (
        <label className="cursor-pointer">
            <input type="radio" name={name} value={value} checked={checked} onChange={onChange} className="peer sr-only" />
            <span className="block h-full rounded-xl border border-line bg-white p-4 transition peer-checked:border-ink peer-checked:ring-2 peer-checked:ring-ink peer-focus-visible:ring-4 peer-focus-visible:ring-signal/60">
        <span className="block font-semibold">{title}</span>
                {hint && <span className="mt-0.5 block text-sm text-slate">{hint}</span>}
      </span>
        </label>
    );
}

export default function ItemForm({ initial, existingCount = 0, lockType = false, submitLabel, busyLabel, onSubmit }) {
    const [form, setForm] = useState(() => {
        const base = {
            type: "LOST",
            title: "",
            category: "ELECTRONICS",
            description: "",
            eventDate: todayISO(),
            eventTime: "",
            locationText: "",
            foundHandling: "WITH_FINDER",
            latitude: null,
            longitude: null,
            ...initial,
        };
        return { ...base, questions: base.questions?.length ? base.questions : [emptyQuestion()] };
    });
    const [files, setFiles] = useState([]);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    const isFound = form.type === "FOUND";
    const slots = MAX_PHOTOS - existingCount;
    const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const setQuestion = (i, field, value) =>
        setForm({ ...form, questions: form.questions.map((q, idx) => (idx === i ? { ...q, [field]: value } : q)) });
    const addQuestion = () => setForm({ ...form, questions: [...form.questions, emptyQuestion()] });
    const removeQuestion = (i) => setForm({ ...form, questions: form.questions.filter((_, idx) => idx !== i) });

    const submit = async (e) => {
        e.preventDefault();
        setError("");

        if (isFound && existingCount + files.length === 0) {
            setError("Add at least one photo of the item you found.");
            return;
        }

        let questions = [];
        if (isFound) {
            const rows = form.questions.map((q) => ({ question: q.question.trim(), answer: q.answer.trim() }));
            if (rows.some((q) => Boolean(q.question) !== Boolean(q.answer))) {
                setError("Fill in both the question and its answer, or remove the empty one.");
                return;
            }
            questions = rows.filter((q) => q.question);
            if (questions.length === 0) {
                setError("Add at least one verification question.");
                return;
            }
        }

        setBusy(true);
        try {
            await onSubmit({
                data: {
                    ...form,
                    eventTime: form.eventTime || null,
                    foundHandling: isFound ? form.foundHandling : null,
                    questions,
                },
                files,
            });
        } catch (err) {
            setError(errMsg(err));
        } finally {
            setBusy(false);
        }
    };

    return (
        <form onSubmit={submit} className="space-y-6">
            <Alert type="error">{error}</Alert>

            {lockType ? (
                <p className="text-sm text-slate">
                    This is a <strong className="text-ink">{isFound ? "found" : "lost"}</strong> report. The type can’t be changed.
                </p>
            ) : (
                <fieldset>
                    <legend className={labelCls}>What happened?</legend>
                    <div className="grid grid-cols-2 gap-3">
                        <Choice name="type" value="LOST" checked={!isFound} onChange={change} title="I lost something" />
                        <Choice name="type" value="FOUND" checked={isFound} onChange={change} title="I found something" />
                    </div>
                </fieldset>
            )}

            <Field id="title" label="Item name" placeholder="Blue water bottle" maxLength={120}
                   value={form.title} onChange={change} required />

            <div>
                <label htmlFor="category" className={labelCls}>Category</label>
                <select id="category" name="category" className={inputCls} value={form.category} onChange={change}>
                    {categories.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
            </div>

            <div>
                <label htmlFor="description" className={labelCls}>Description</label>
                <textarea id="description" name="description" rows={4} maxLength={2000} className={inputCls}
                          value={form.description} onChange={change} required />
                <p className="mt-1 text-xs text-slate">
                    {isFound
                        ? "Describe it, but keep identifying details for the verification questions below."
                        : "Colour, brand, marks, anything that helps someone recognise it."}
                </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
                <Field id="eventDate" label={isFound ? "Date found" : "Date lost"} type="date"
                       max={todayISO()} value={form.eventDate} onChange={change} required />
                <Field id="eventTime" label="Approximate time (optional)" type="time"
                       value={form.eventTime} onChange={change} />
            </div>

            <Field id="locationText" label={isFound ? "Where did you find it?" : "Where did you lose it?"}
                   placeholder="Library, 2nd floor" maxLength={150}
                   value={form.locationText} onChange={change} required />

            <div>
                <p className={labelCls}>Pin it on the map (optional)</p>
                <p className="mb-3 text-xs text-slate">
                    A pin helps people find the exact spot and lets the map show your item. The place name above is still what people read.
                </p>
                <LocationPicker
                    type={form.type}
                    value={form.latitude != null ? { lat: form.latitude, lng: form.longitude } : null}
                    onChange={(p) => setForm({ ...form, latitude: p ? p.lat : null, longitude: p ? p.lng : null })}
                />
            </div>

            {isFound && (
                <fieldset>
                    <legend className={labelCls}>Where is the item now?</legend>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <Choice name="foundHandling" value="WITH_FINDER" checked={form.foundHandling === "WITH_FINDER"}
                                onChange={change} title="I’m keeping it safe" hint="The owner will contact you." />
                        <Choice name="foundHandling" value="SECURITY_OFFICE" checked={form.foundHandling === "SECURITY_OFFICE"}
                                onChange={change} title="I handed it to the security office" hint="The owner can collect it there." />
                    </div>
                </fieldset>
            )}

            {isFound && (
                <fieldset>
                    <legend className={labelCls}>Verification questions</legend>
                    <p className="mb-3 text-xs text-slate">
                        Ask 1 to 3 things only the real owner would know, like the lock screen wallpaper or a sticker on the back,
                        and write the correct answer. Only you and admins can see the answers. They are never shown to people claiming the item.
                    </p>
                    <div className="space-y-4">
                        {form.questions.map((q, i) => (
                            <div key={i} className="rounded-xl bg-white p-4 ring-1 ring-line">
                                <Field id={`question-${i}`} label={`Question ${i + 1}`} placeholder="What is the lock screen wallpaper?"
                                       maxLength={200} value={q.question} onChange={(e) => setQuestion(i, "question", e.target.value)} />
                                <div className="mt-3">
                                    <Field id={`answer-${i}`} label="Correct answer" placeholder="A photo of a dog on a beach"
                                           maxLength={200} value={q.answer} onChange={(e) => setQuestion(i, "answer", e.target.value)} />
                                </div>
                                {form.questions.length > 1 && (
                                    <button type="button" onClick={() => removeQuestion(i)}
                                            className="mt-3 text-sm font-semibold underline underline-offset-4">
                                        Remove question
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                    {form.questions.length < MAX_QUESTIONS && (
                        <Button type="button" variant="ghost" className="mt-3 !py-1.5 text-sm" onClick={addQuestion}>
                            Add another question
                        </Button>
                    )}
                </fieldset>
            )}

            <div>
                <p className={labelCls}>Photos</p>
                <p className="mb-3 text-xs text-slate">
                    {isFound ? "Required. Add 1 to 4 clear photos." : "Optional. A photo helps people recognise it."}{" "}
                    JPG, PNG or WebP, up to 5 MB each.
                </p>
                {slots > 0 ? (
                    <ImagePicker files={files} setFiles={setFiles} max={slots} onError={setError} />
                ) : (
                    <p className="text-sm text-slate">This post already has 4 photos. Remove one to add another.</p>
                )}
            </div>

            <Button busy={busy}>{busy ? busyLabel : submitLabel}</Button>
        </form>
    );
}