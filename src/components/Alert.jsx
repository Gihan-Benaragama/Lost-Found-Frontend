const styles = {
    error: "border-coral/30 bg-coral/10 text-coral",
    success: "border-leaf/30 bg-leaf/10 text-leaf",
};

export default function Alert({ type = "error", children }) {
    if (!children) return null;
    return (
        <p role={type === "error" ? "alert" : "status"}
           className={`mb-5 rounded-xl border px-4 py-3 text-sm font-medium ${styles[type]}`}>
            {children}
        </p>
    );
}