import { Navbar } from '@/components/layout/Navbar';

export default function LPAPage() {
    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                <div className="px-4 py-6 sm:px-0">
                    <div className="border-4 border-dashed border-gray-200 rounded-lg p-8">
                        <h1 className="text-3xl font-bold text-gray-900 mb-4">
                            LPA - Layered Process Audit
                        </h1>
                        <p className="text-gray-600 mb-6">
                            Sistema de auditorías por capas para asegurar la calidad de los procesos.
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            <a
                                href="/home/quality/lpa/cuestionario"
                                className="block p-6 bg-white rounded-lg shadow hover:shadow-lg transition-shadow"
                            >
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">Cuestionario Auditoría</h3>
                                <p className="text-sm text-gray-600">Gestionar cuestionarios de auditoría LPA</p>
                            </a>
                            <a
                                href="/home/quality/lpa/empleados"
                                className="block p-6 bg-white rounded-lg shadow hover:shadow-lg transition-shadow"
                            >
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">Empleados</h3>
                                <p className="text-sm text-gray-600">Gestión de empleados autorizados para LPA</p>
                            </a>
                            <a
                                href="/home/quality/lpa/resultados"
                                className="block p-6 bg-white rounded-lg shadow hover:shadow-lg transition-shadow"
                            >
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">Resultados</h3>
                                <p className="text-sm text-gray-600">Ver resultados de auditorías LPA</p>
                            </a>
                            <a
                                href="/home/quality/lpa/cancelaciones"
                                className="block p-6 bg-white rounded-lg shadow hover:shadow-lg transition-shadow"
                            >
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">Cancelaciones</h3>
                                <p className="text-sm text-gray-600">Gestionar cancelaciones de auditorías</p>
                            </a>
                            <a
                                href="/home/quality/lpa/incidencias"
                                className="block p-6 bg-white rounded-lg shadow hover:shadow-lg transition-shadow"
                            >
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">Incidencias</h3>
                                <p className="text-sm text-gray-600">Registro y seguimiento de incidencias</p>
                            </a>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
