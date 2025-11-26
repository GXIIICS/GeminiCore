'use client';

import React, { useState, useEffect } from 'react';
import {
    getCancelaciones,
    getCancelacionById,
    type FiltrosCancelaciones,
    type Cancelacion
} from '@/lib/actions/cancelacionesLPA';

// ===========================================================================================
// MAIN COMPONENT
// ===========================================================================================

export default function Cancellations() {
    // State management
    const [cancelaciones, setCancelaciones] = useState<Cancelacion[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Pagination state
    const [paginaActual, setPaginaActual] = useState(1);
    const [totalPaginas, setTotalPaginas] = useState(1);
    const [totalItems, setTotalItems] = useState(0);

    // Filter state
    const [filtros, setFiltros] = useState<FiltrosCancelaciones>({});
    const [fechaInicio, setFechaInicio] = useState('');
    const [fechaFin, setFechaFin] = useState('');
    const [semana, setSemana] = useState('');
    const [area, setArea] = useState('');
    const [turno, setTurno] = useState('');
    const [busqueda, setBusqueda] = useState('');

    // Selection state
    const [selectedCancelacion, setSelectedCancelacion] = useState<number | null>(null);

    // ===========================================================================================
    // EFFECTS
    // ===========================================================================================

    useEffect(() => {
        cargarCancelaciones();
    }, [paginaActual]);

    // ===========================================================================================
    // DATA LOADING
    // ===========================================================================================

    const cargarCancelaciones = async () => {
        setLoading(true);
        setError(null);

        try {
            const result = await getCancelaciones(filtros, paginaActual);

            if (result.success && result.data) {
                setCancelaciones(result.data.data);
                setTotalItems(result.data.total);
                setTotalPaginas(result.data.totalPaginas);
            } else {
                setError(result.message || 'Error al cargar cancelaciones');
                setCancelaciones([]);
            }
        } catch (err: any) {
            setError('Error inesperado al cargar cancelaciones');
            console.error(err);
            setCancelaciones([]);
        } finally {
            setLoading(false);
        }
    };

    // ===========================================================================================
    // FILTER HANDLERS
    // ===========================================================================================

    const handleFiltrar = () => {
        const nuevosFiltros: FiltrosCancelaciones = {};

        if (fechaInicio) nuevosFiltros.fechaInicio = fechaInicio;
        if (fechaFin) nuevosFiltros.fechaFin = fechaFin;
        if (semana) nuevosFiltros.semana = semana;
        if (area) nuevosFiltros.area = area;
        if (turno) nuevosFiltros.turno = turno;
        if (busqueda) nuevosFiltros.busqueda = busqueda;

        setFiltros(nuevosFiltros);
        setPaginaActual(1);

        setTimeout(() => cargarCancelaciones(), 0);
    };

    const handleLimpiar = () => {
        setFechaInicio('');
        setFechaFin('');
        setSemana('');
        setArea('');
        setTurno('');
        setBusqueda('');

        setFiltros({});
        setPaginaActual(1);

        setTimeout(() => cargarCancelaciones(), 0);
    };

    // ===========================================================================================
    // SELECTION HANDLERS
    // ===========================================================================================

    const handleSelectCancelacion = (id: number) => {
        setSelectedCancelacion(id);
    };

    const handleAbrirDetalles = async (id: number) => {
        const result = await getCancelacionById(id);
        if (result.success && result.data) {
            // TODO: Open details modal
            console.log('Detalles:', result.data);
            alert(`Detalles de cancelación ${id}\nUsuario: ${result.data.Usuario}\nÁrea: ${result.data.Area}\nEstado: ${result.data.statusTexto}`);
        } else {
            alert(result.message || 'Error al cargar detalles');
        }
    };

    // ===========================================================================================
    // RENDER
    // ===========================================================================================

    const { inicio, fin } = {
        inicio: Math.min((paginaActual - 1) * 10 + 1, totalItems),
        fin: Math.min(paginaActual * 10, totalItems)
    };

    return (
        <div className="container mx-auto p-6">
            <div className="bg-white rounded-lg shadow-lg p-6">
                {/* Header */}
                <div className="mb-6">
                    <h1 className="text-3xl font-bold text-gray-800">Cancelaciones LPA</h1>
                    <p className="text-gray-600 mt-2">Gestión de auditorías canceladas y solicitudes de aprobación</p>
                </div>

                {/* Filters Panel */}
                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                    <h2 className="text-lg font-semibold text-gray-700 mb-4">Filtros</h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
                                type="text"
                                value={semana}
                                onChange={(e) => setSemana(e.target.value)}
                                placeholder="Número de semana"
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>

                        {/* Área */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Área
                            </label>
                            <select
                                value={area}
                                onChange={(e) => setArea(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                                <option value="">-- Todas las Áreas --</option>
                                <option value="Producción">Producción</option>
                                <option value="Calidad">Calidad</option>
                                <option value="Mantenimiento">Mantenimiento</option>
                            </select>
                        </div>

                        {/* Turno */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Turno
                            </label>
                            <select
                                value={turno}
                                onChange={(e) => setTurno(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                                <option value="">-- Todos los Turnos --</option>
                                <option value="1">Turno 1</option>
                                <option value="2">Turno 2</option>
                                <option value="3">Turno 3</option>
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
                                placeholder="Usuario, operación, área..."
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
                        <p className="mt-4 text-gray-600">Cargando cancelaciones...</p>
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
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Usuario</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider hide-mobile">Turno</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider hide-mobile">Semana</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Operación</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider hide-mobile">Área</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Nivel</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Estado</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {cancelaciones.map((cancelacion) => (
                                        <tr
                                            key={cancelacion.ID}
                                            onClick={() => handleAbrirDetalles(cancelacion.ID)}
                                            className="hover:bg-gray-50 cursor-pointer"
                                        >
                                            <td
                                                className="px-4 py-3"
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                <input
                                                    type="radio"
                                                    name="selectedCancelacion"
                                                    checked={selectedCancelacion === cancelacion.ID}
                                                    onChange={() => handleSelectCancelacion(cancelacion.ID)}
                                                    className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                                                />
                                            </td>
                                            <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                                                {cancelacion.ID}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900">
                                                {cancelacion.Usuario}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900 hide-mobile">
                                                {cancelacion.Turno}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900 hide-mobile">
                                                {cancelacion.Semana}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900">
                                                {cancelacion.Operacion}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900 hide-mobile">
                                                {cancelacion.Area}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900">
                                                {cancelacion.nivelAudRes}
                                            </td>
                                            <td className="px-4 py-3 text-sm">
                                                <span className={`status-badge ${cancelacion.statusClase}`}>
                                                    {cancelacion.statusTexto}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {cancelaciones.length === 0 && (
                                <div className="text-center py-12 text-gray-500">
                                    <i className="fas fa-inbox text-4xl mb-4"></i>
                                    <p>No se encontraron cancelaciones</p>
                                </div>
                            )}
                        </div>

                        {/* Pagination Controls */}
                        {totalPaginas > 1 && (
                            <div className="flex justify-between items-center mt-6">
                                <button
                                    onClick={() => setPaginaActual(p => p - 1)}
                                    disabled={paginaActual <= 1}
                                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    ← Anterior
                                </button>

                                <div className="text-sm text-gray-600">
                                    Página {paginaActual} de {totalPaginas}
                                </div>

                                <button
                                    onClick={() => setPaginaActual(p => p + 1)}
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

                .status-pendiente {
                    background-color: #fef3c7;
                    color: #92400e;
                }

                .status-aprobada {
                    background-color: #d1fae5;
                    color: #065f46;
                }

                .status-rechazada {
                    background-color: #fee2e2;
                    color: #991b1b;
                }

                .status-cancelado {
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
