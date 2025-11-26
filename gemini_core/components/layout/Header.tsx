export function Header({ title, description }: { title: string; description?: string }) {
    return (
        <header className="bg-white shadow-sm">
            <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
                <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
                {description && (
                    <p className="mt-2 text-sm text-gray-600">{description}</p>
                )}
            </div>
        </header>
    );
}
