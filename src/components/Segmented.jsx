export default function Segmented({ legend, name, value, options, onChange }) {
    return (
        <fieldset>
            <legend className="sr-only">{legend}</legend>
            <div className="inline-grid auto-cols-fr grid-flow-col gap-1 rounded-xl bg-white p-1 ring-1 ring-line">
                {options.map(([v, label]) => (
                    <label key={v || "all"} className="cursor-pointer">
                        <input type="radio" name={name} value={v} checked={value === v}
                               onChange={() => onChange(v)} className="peer sr-only" />
                        <span className="block rounded-lg px-4 py-1.5 text-center text-sm font-semibold text-slate transition peer-checked:bg-ink peer-checked:text-white peer-focus-visible:ring-4 peer-focus-visible:ring-signal/60">
              {label}
            </span>
                    </label>
                ))}
            </div>
        </fieldset>
    );
}