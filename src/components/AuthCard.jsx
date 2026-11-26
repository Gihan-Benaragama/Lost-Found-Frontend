export default function AuthCard({ title, children }) {
    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-md rounded-2xl shadow p-8">
                <h1 className="text-2xl font-bold text-center mb-6">{title}</h1>
                {children}
            </div>
        </div>
    );
}