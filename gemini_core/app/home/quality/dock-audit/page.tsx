import { Navbar } from '@/components/layout/Navbar';

export default function DockAuditPage() {
    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                <div className="px-4 py-6 sm:px-0">
                    <div className="bg-white shadow rounded-lg p-6">
                        <h1 className="text-3xl font-bold text-gray-900 mb-4">
                            DockAudit - Auditoría de Muelle
                        </h1>
                        <p className="text-gray-600 mb-6">
                            Sistema de auditoría para procesos de recepción y despacho en muelles.
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                            <div className="bg-indigo-50 p-6 rounded-lg">
                                <h3 className="text-lg font-semibold text-indigo-900 mb-2">Recepción</h3>
                                <p className="text-sm text-indigo-700">Auditoría de procesos de recepción de materiales</p>
                            </div>
                            <div className="bg-teal-50 p-6 rounded-lg">
                                <h3 className="text-lg font-semibold text-teal-900 mb-2">Despacho</h3>
                                <p className="text-sm text-teal-700">Auditoría de procesos de despacho de producto</p>
                            </div>
                            <div className="bg-orange-50 p-6 rounded-lg">
                                <h3 className="text-lg font-semibold text-orange-900 mb-2">Documentación</h3>
                                <p className="text-sm text-orange-700">Verificación de documentación y registros</p>
                            </div>
                            <div className="bg-pink-50 p-6 rounded-lg">
                                <h3 className="text-lg font-semibold text-pink-900 mb-2">Seguridad</h3>
                                <p className="text-sm text-pink-700">Auditoría de procedimientos de seguridad</p>
                            </div>
                        </div>
                        <div className="border-t border-gray-200 mt-8 pt-6">
                            <p className="text-gray-500">Contenido en desarrollo...</p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
