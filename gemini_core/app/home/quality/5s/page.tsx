import { Navbar } from '@/components/layout/Navbar';

export default function FiveSPage() {
    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                <div className="px-4 py-6 sm:px-0">
                    <div className="bg-white shadow rounded-lg p-6">
                        <h1 className="text-3xl font-bold text-gray-900 mb-4">
                            5S - Metodología de Organización
                        </h1>
                        <p className="text-gray-600 mb-6">
                            Sistema de gestión de las 5S: Seiri (Clasificar), Seiton (Ordenar), Seiso (Limpiar), Seiketsu (Estandarizar), Shitsuke (Disciplina).
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
                            <div className="bg-blue-50 p-6 rounded-lg">
                                <h3 className="text-lg font-semibold text-blue-900 mb-2">Seiri - Clasificar</h3>
                                <p className="text-sm text-blue-700">Separar lo necesario de lo innecesario</p>
                            </div>
                            <div className="bg-green-50 p-6 rounded-lg">
                                <h3 className="text-lg font-semibold text-green-900 mb-2">Seiton - Ordenar</h3>
                                <p className="text-sm text-green-700">Un lugar para cada cosa y cada cosa en su lugar</p>
                            </div>
                            <div className="bg-yellow-50 p-6 rounded-lg">
                                <h3 className="text-lg font-semibold text-yellow-900 mb-2">Seiso - Limpiar</h3>
                                <p className="text-sm text-yellow-700">Mantener limpio el área de trabajo</p>
                            </div>
                            <div className="bg-purple-50 p-6 rounded-lg">
                                <h3 className="text-lg font-semibold text-purple-900 mb-2">Seiketsu - Estandarizar</h3>
                                <p className="text-sm text-purple-700">Crear estándares y procedimientos</p>
                            </div>
                            <div className="bg-red-50 p-6 rounded-lg">
                                <h3 className="text-lg font-semibold text-red-900 mb-2">Shitsuke - Disciplina</h3>
                                <p className="text-sm text-red-700">Mantener y mejorar continuamente</p>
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
