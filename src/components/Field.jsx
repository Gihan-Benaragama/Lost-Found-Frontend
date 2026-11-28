import { inputCls, labelCls } from "../ui";

export default function Field({ label, id, hint, ...props }) {
    return (
        <div>
            <label htmlFor={id} className={labelCls}>{label}</label>
            <input id={id} name={props.name || id} className={inputCls} {...props} />
            {hint && <p className="mt-1 text-xs text-slate">{hint}</p>}
        </div>
    );
}