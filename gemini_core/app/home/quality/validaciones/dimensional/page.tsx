import { Navbar } from '@/components/layout/Navbar';

export default function DimensionalPage() {
    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                <div className="px-4 py-6 sm:px-0">
                    <div className="bg-white shadow rounded-lg p-6">
                        <h1 className="text-3xl font-bold text-gray-900 mb-4">
                            Validación Dimensional
                        </h1>
                        <p className="text-gray-600 mb-6">
                            Control y validación de medidas y dimensiones de componentes.
                        </p>
                        <div className="border-t border-gray-200 pt-6">
                            <p className="text-gray-500">Contenido en desarrollo...</p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
