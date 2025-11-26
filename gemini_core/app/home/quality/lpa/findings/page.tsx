'use client';

import React, { useState, useEffect } from 'react';
import { getIncidenciasLPA, type FiltrosIncidencias, type IncidenciaLPAExtended } from '@/lib/actions/incidenciasLPA';

// ===========================================================================================
// MAIN COMPONENT
// ===========================================================================================

export default function IncidenciasLPA() {
    // State management
    const [incidencias, setIncidencias] = useState<IncidenciaLPAExtended[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Pagination state
    const [paginaActual, setPaginaActual] = useState(1);
    const [totalPaginas, setTotalPaginas] = useState(1);
    const [totalItems, setTotalItems] = useState(0);
    const [itemsPorPagina, setItemsPorPagina] = useState(10);

    // Filter state
    const [filtros, setFiltros] = useState<FiltrosIncidencias>({
        visualizacion: 'mis_incidencias',
        estatus: 'all'
    });

    // Form state for filters
    const [fechaInicio, setFechaInicio] = useState('');
    const [fechaFin, setFechaFin] = useState('');
    const [semana, setSemana] = useState('');
    const [estatus, setEstatus] = useState('all');
    const [busqueda, setBusqueda] = useState('');
    const [visualizacion, setVisualizacion] = useState('mis_incidencias');

    // Selection state
    const [selectedIncidencia, setSelectedIncidencia] = useState<number | null>(null);

    // User session (TODO: Get from actual session/auth)
    const [username, setUsername] = useState('');

    // ===========================================================================================
    // EFFECTS
    // ===========================================================================================

    useEffect(() => {
        // TODO: Get username from session/auth
        // For now, using a placeholder
        const sessionUsername = 'user'; // Replace with actual session logic
        setUsername(sessionUsername);
    }, []);

    useEffect(() => {
        if (username) {
            cargarIncidencias();
        }
    }, [paginaActual, username]);

    // ===========================================================================================
    // DATA LOADING
    // ===========================================================================================

    const cargarIncidencias = async () => {
        setLoading(true);
        setError(null);

        try {
            const result = await getIncidenciasLPA(filtros, paginaActual, username);

            if (result.success && result.data) {
                setIncidencias(result.data.data);
                setTotalItems(result.data.total);
                setTotalPaginas(result.data.totalPaginas);
                setItemsPorPagina(result.data.itemsPorPagina);
            } else {
                setError(result.message || 'Error al cargar incidencias');
                setIncidencias([]);
            }
        } catch (err: any) {
            setError('Error inesperado al cargar incidencias');
            console.error(err);
            setIncidencias([]);
        } finally {
            setLoading(false);
        }
    };

    // ===========================================================================================
    // FILTER HANDLERS
    // ===========================================================================================

    const handleFiltrar = () => {
        const nuevosFiltros: FiltrosIncidencias = {
            visualizacion: visualizacion as 'mis_incidencias' | 'todas',
            estatus: estatus as any
        };

        if (fechaInicio) nuevosFiltros.fechaInicio = fechaInicio;
        if (fechaFin) nuevosFiltros.fechaFin = fechaFin;
        if (semana) nuevosFiltros.semana = parseInt(semana);
        if (busqueda) nuevosFiltros.busqueda = busqueda;

        setFiltros(nuevosFiltros);
        setPaginaActual(1);

        // Trigger reload
        setTimeout(() => cargarIncidencias(), 0);
    };

    const handleLimpiar = () => {
        setFechaInicio('');
        setFechaFin('');
        setSemana('');
        setEstatus('all');
        setBusqueda('');
        setVisualizacion('mis_incidencias');

        setFiltros({
            visualizacion: 'mis_incidencias',
            estatus: 'all'
        });
        setPaginaActual(1);

        // Trigger reload
        setTimeout(() => cargarIncidencias(), 0);
    };

    // ===========================================================================================
    // PAGINATION HANDLERS
    // ===========================================================================================

    const handleAnterior = () => {
        if (paginaActual > 1) {
            setPaginaActual(paginaActual - 1);
        }
    };

    const handleSiguiente = () => {
        if (paginaActual < totalPaginas) {
            setPaginaActual(paginaActual + 1);
        }
    };

    // ===========================================================================================
    // SELECTION HANDLERS
    // ===========================================================================================

    const handleSelectIncidencia = (id: number) => {
        setSelectedIncidencia(id);
    };

    const handleAbrirDetalles = (id: number) => {
        // TODO: Open details modal
        console.log('Abrir detalles de incidencia:', id);
    };

    // ===========================================================================================
    // RENDER HELPERS
    // ===========================================================================================

    const calcularRangoMostrado = () => {
        const inicio = Math.min((paginaActual - 1) * itemsPorPagina + 1, totalItems);
        const fin = Math.min(paginaActual * itemsPorPagina, totalItems);
        return { inicio, fin };
    };

    // ===========================================================================================
    // RENDER
    // ===========================================================================================

    const { inicio, fin } = calcularRangoMostrado();

    return (
        <div className="container mx-auto p-6">
            <div className="bg-white rounded-lg shadow-lg p-6">
                {/* Header */}
                <div className="mb-6">
                    <h1 className="text-3xl font-bold text-gray-800">Incidencias LPA</h1>
                    <p className="text-gray-600 mt-2">Gestión de hallazgos y seguimiento de incidencias</p>
                </div>

                {/* Filters Panel */}
                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                    <h2 className="text-lg font-semibold text-gray-700 mb-4">Filtros</h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {/* Visualización */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Visualización
                            </label>
                            <select
                                value={visualizacion}
                                onChange={(e) => setVisualizacion(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                                <option value="mis_incidencias">Mis Incidencias</option>
                                <option value="todas">Todas las Incidencias</option>
                            </select>
                        </div>

                        {/* Fecha Inicio */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Fecha Inicio
                            </label>
                            <input
                                type="date"
                                value={fechaInicio}
                                onChange={(e) => setFechaInicio(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>

                        {/* Fecha Fin */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Fecha Fin
                            </label>
                            <input
                                type="date"
                                value={fechaFin}
                                onChange={(e) => setFechaFin(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>

                        {/* Semana */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Semana
                            </label>
                            <input
                                type="number"
                                value={semana}
                                onChange={(e) => setSemana(e.target.value)}
                                placeholder="Número de semana"
                                min="1"
                                max="53"
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>

                        {/* Estatus */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Estatus
                            </label>
                            <select
                                value={estatus}
                                onChange={(e) => setEstatus(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                                <option value="all">Todos</option>
                                <option value="closed">Cerrado</option>
                                <option value="seen">Visto</option>
                                <option value="warning">Advertencia</option>
                                <option value="vencido">Vencido</option>
                            </select>
                        </div>

                        {/* Búsqueda */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Búsqueda
                            </label>
                            <input
                                type="text"
                                value={busqueda}
                                onChange={(e) => setBusqueda(e.target.value)}
                                placeholder="Descripción o responsable..."
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>
                    </div>

                    {/* Filter Buttons */}
                    <div className="flex gap-3 mt-4">
                        <button
                            onClick={handleFiltrar}
                            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
                        >
                            Filtrar
                        </button>
                        <button
                            onClick={handleLimpiar}
                            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-semibold transition-colors"
                        >
                            Limpiar
                        </button>
                    </div>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                        <i className="fas fa-exclamation-triangle mr-2"></i>
                        {error}
                    </div>
                )}

                {/* Loading State */}
                {loading ? (
                    <div className="text-center py-12">
                        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                        <p className="mt-4 text-gray-600">Cargando incidencias...</p>
                    </div>
                ) : (
                    <>
                        {/* Results Info */}
                        <div className="mb-4 flex justify-between items-center">
                            <div className="text-sm text-gray-600">
                                Mostrando {inicio} - {fin} de {totalItems}
                            </div>
                            <div className="text-sm text-gray-600">
                                Página {paginaActual} de {Math.max(1, totalPaginas)}
                            </div>
                        </div>

                        {/* Table */}
                        <div className="overflow-x-auto">
                            <table className="min-w-full bg-white border border-gray-200">
                                <thead className="bg-gray-100">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider w-12"></th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">ID</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Área</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider hide-mobile">Línea</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Operación</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider hide-mobile">Semana</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Estado</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {incidencias.map((incidencia) => (
                                        <tr
                                            key={incidencia.id}
                                            onClick={() => handleAbrirDetalles(incidencia.id)}
                                            className="hover:bg-gray-50 cursor-pointer"
                                        >
                                            <td
                                                className="px-4 py-3"
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                <input
                                                    type="radio"
                                                    name="selectedIncidencia"
                                                    checked={selectedIncidencia === incidencia.id}
                                                    onChange={() => handleSelectIncidencia(incidencia.id)}
                                                    className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                                                />
                                            </td>
                                            <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                                                {incidencia.id}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900">
                                                {incidencia.area}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900 hide-mobile">
                                                {incidencia.line}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900">
                                                {incidencia.operation}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900 hide-mobile">
                                                {incidencia.semana}
                                            </td>
                                            <td className="px-4 py-3 text-sm">
                                                <span className={`status-badge ${incidencia.estadoClase}`}>
                                                    {incidencia.estadoTexto}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {incidencias.length === 0 && (
                                <div className="text-center py-12 text-gray-500">
                                    <i className="fas fa-inbox text-4xl mb-4"></i>
                                    <p>No se encontraron incidencias</p>
                                </div>
                            )}
                        </div>

                        {/* Pagination Controls */}
                        {totalPaginas > 1 && (
                            <div className="flex justify-between items-center mt-6">
                                <button
                                    onClick={handleAnterior}
                                    disabled={paginaActual <= 1}
                                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    ← Anterior
                                </button>

                                <div className="text-sm text-gray-600">
                                    Página {paginaActual} de {totalPaginas}
                                </div>

                                <button
                                    onClick={handleSiguiente}
                                    disabled={paginaActual >= totalPaginas}
                                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Siguiente →
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* CSS Styles */}
            <style jsx>{`
                .status-badge {
                    display: inline-block;
                    padding: 0.25rem 0.75rem;
                    border-radius: 9999px;
                    font-size: 0.75rem;
                    font-weight: 600;
                    text-align: center;
                }

                .status-cerrado {
                    background-color: #d1fae5;
                    color: #065f46;
                }

                .status-rechazado {
                    background-color: #fee2e2;
                    color: #991b1b;
                }

                .status-vencido {
                    background-color: #fecaca;
                    color: #7f1d1d;
                }

                .status-advertencia {
                    background-color: #fef3c7;
                    color: #92400e;
                }

                .status-visto {
                    background-color: #dbeafe;
                    color: #1e40af;
                }

                .status-pendiente {
                    background-color: #f3f4f6;
                    color: #374151;
                }

                @media (max-width: 768px) {
                    .hide-mobile {
                        display: none;
                    }
                }
            `}</style>
        </div>
    );
}
