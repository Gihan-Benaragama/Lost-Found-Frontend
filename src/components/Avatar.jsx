export default function Avatar({ name = "", size = "h-9 w-9 text-sm" }) {
    const initials =
        name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "?";
    return (
        <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full bg-signal font-bold text-ink ${size}`}>
      {initials}
    </span>
    );
}