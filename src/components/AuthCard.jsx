import Brand from "./Brand";

export default function AuthCard({ title, subtitle, children }) {
    return (
        <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
            <aside className="relative hidden flex-col justify-between overflow-hidden bg-ink p-12 text-white lg:flex
                        bg-[radial-gradient(circle,rgba(255,255,255,0.08)_1px,transparent_1px)] bg-[length:24px_24px]">
                <Brand light />

                <div className="tag-swing mx-auto flex w-64 flex-col items-center" aria-hidden="true">
                    <div className="h-24 w-px bg-white/50" />
                    <div className="relative w-full rounded-3xl bg-signal p-6 pt-8 text-ink shadow-2xl">
                        <span className="absolute -top-3 left-1/2 h-5 w-5 -translate-x-1/2 rounded-full bg-ink ring-4 ring-signal" />
                        <p className="font-display text-3xl font-extrabold">Found</p>
                        <p className="mt-3 text-lg font-semibold">Blue water bottle</p>
                        <p className="text-sm">Library, 2nd floor</p>
                        <p className="text-sm">Tuesday, 3:10 PM</p>
                        <div className="my-4 border-t-2 border-dashed border-ink/30" />
                        <p className="text-sm font-semibold">Waiting for its owner</p>
                    </div>
                </div>

                <div className="max-w-sm">
                    <p className="font-display text-3xl font-extrabold leading-tight">
                        Lost something on campus? Someone may already have it.
                    </p>
                    <p className="mt-3 text-white/70">
                        Report what you lost or found, and prove it’s yours to get it back.
                    </p>
                </div>
            </aside>

            <main className="flex items-center bg-mist px-6 py-10 sm:px-12">
                <div className="mx-auto w-full max-w-md">
                    <div className="mb-10 lg:hidden"><Brand /></div>
                    <h1 className="font-display text-3xl font-extrabold">{title}</h1>
                    {subtitle && <p className="mt-2 text-slate">{subtitle}</p>}
                    <div className="mt-8">{children}</div>
                </div>
            </main>
        </div>
    );
}