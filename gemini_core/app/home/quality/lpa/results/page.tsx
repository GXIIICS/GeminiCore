'use client';

import React, { useState, useEffect } from 'react';
import {
    getResultadosAuditoria,
    type FiltrosResultados,
    type ResultadoAuditoria,
    type ResumenMetricas
} from '@/lib/actions/resultadosLPA';

export default function Results() {
    // State
    const [resultados, setResultados] = useState<ResultadoAuditoria[]>([]);
    const [resumen, setResumen] = useState<ResumenMetricas | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Filters
    const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0]);
    const [busqueda, setBusqueda] = useState('');

    // Load data
    const cargarDatos = async () => {
        setLoading(true);
        setError(null);
        try {
            const filtros: FiltrosResultados = {
                fecha,
                busqueda: busqueda || undefined
            };

            const result = await getResultadosAuditoria(filtros);

            if (result.success && result.data) {
                setResultados(result.data);
                setResumen(result.resumen || null);
            } else {
                setError(result.message || 'Error al cargar datos');
            }
        } catch (err) {
            setError('Error inesperado');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        cargarDatos();
    }, [fecha]); // Auto-reload on date change

    // Handlers
    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        cargarDatos();
    };

    return (
        <div className="container mx-auto p-6">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800">Resultados de Auditoría LPA</h1>
                <p className="text-gray-600 mt-2">Monitoreo de ejecución y tiempos de auditoría</p>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-lg shadow p-4 mb-6">
                <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4 items-end">
                    <div className="w-full md:w-auto">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
                        <input
                            type="date"
                            value={fecha}
                            onChange={(e) => setFecha(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div className="w-full md:w-96">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Buscar Usuario</label>
                        <input
                            type="text"
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                            placeholder="Nombre del auditor..."
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <button
                        type="submit"
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
                    >
                        Actualizar
                    </button>
                </form>
            </div>

            {/* Metrics Cards */}
            {resumen && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
                        <p className="text-sm text-gray-500 font-medium uppercase">Total Auditorías</p>
                        <p className="text-3xl font-bold text-gray-800 mt-2">{resumen.totalAuditorias}</p>
                    </div>
                    <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
                        <p className="text-sm text-gray-500 font-medium uppercase">Completadas</p>
                        <p className="text-3xl font-bold text-gray-800 mt-2">{resumen.completadas}</p>
                    </div>
                    <div className="bg-white rounded-lg shadow p-6 border-l-4 border-yellow-500">
                        <p className="text-sm text-gray-500 font-medium uppercase">Incompletas</p>
                        <p className="text-3xl font-bold text-gray-800 mt-2">{resumen.incompletas}</p>
                    </div>
                    <div className="bg-white rounded-lg shadow p-6 border-l-4 border-purple-500">
                        <p className="text-sm text-gray-500 font-medium uppercase">Tiempo Promedio</p>
                        <p className="text-3xl font-bold text-gray-800 mt-2">{resumen.tiempoPromedio} min</p>
                    </div>
                </div>
            )}

            {/* Error */}
            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
                    {error}
                </div>
            )}

            {/* Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Usuario</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hora Inicio</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hora Fin</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Duración</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Respuestas</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-2"></div>
                                        <p>Cargando resultados...</p>
                                    </td>
                                </tr>
                            ) : resultados.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                                        No se encontraron resultados para la fecha seleccionada.
                                    </td>
                                </tr>
                            ) : (
                                resultados.map((row, index) => (
                                    <tr key={index} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">{row.Usuario}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full 
                                                ${row.Status === 'Completada' ? 'bg-green-100 text-green-800' :
                                                    row.Status === 'En Progreso' ? 'bg-blue-100 text-blue-800' :
                                                        'bg-yellow-100 text-yellow-800'}`}>
                                                {row.Status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {row.HoraInicio}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {row.HoraFin}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            <div className="flex items-center">
                                                <span className="font-medium">{row.DuracionMinutos} min</span>
                                                {/* Visual bar for duration relative to 60 mins */}
                                                <div className="ml-2 w-20 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                                    <div
                                                        className={`h-full rounded-full ${row.DuracionMinutos > 60 ? 'bg-red-500' : 'bg-blue-500'}`}
                                                        style={{ width: `${Math.min(row.DuracionMinutos, 100)}%` }}
                                                    ></div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {row.TotalRespuestas}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
