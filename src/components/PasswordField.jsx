import { useState } from "react";
import { inputCls, labelCls } from "../ui";

export default function PasswordField({ label, id, hint, ...props }) {
    const [show, setShow] = useState(false);
    return (
        <div>
            <label htmlFor={id} className={labelCls}>{label}</label>
            <div className="relative">
                <input id={id} name={props.name || id} type={show ? "text" : "password"}
                       className={`${inputCls} pr-16`} {...props} />
                <button type="button" onClick={() => setShow(!show)}
                        aria-label="Show password" aria-pressed={show}
                        className="absolute inset-y-0 right-2 my-auto h-8 rounded-lg px-2 text-sm font-semibold text-slate hover:text-ink">
                    {show ? "Hide" : "Show"}
                </button>
            </div>
            {hint && <p className="mt-1 text-xs text-slate">{hint}</p>}
        </div>
    );
}