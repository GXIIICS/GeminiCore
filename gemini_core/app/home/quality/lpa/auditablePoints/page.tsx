'use client';

import React, { useState, useEffect } from 'react';
import {
    getCuestionarios,
    getCuestionarioById,
    createCuestionario,
    updateCuestionario,
    deleteCuestionario,
    getAreas,
    getLineas,
    getOperaciones,
    type FiltrosCuestionario,
    type CuestionarioFormData
} from '@/lib/actions/cuestionariosLPA';
import type { QuaCuestionario } from '@/types/database';

// ===========================================================================================
// HELPER FUNCTIONS
// ===========================================================================================

/**
 * Parse level string to checkbox states (client-side helper)
 */
function parseLevelString(nivelString: string): {
    nivel1: boolean;
    nivel2Audit: boolean;
    nivel3Audit: boolean;
    nivel4Audit: boolean;
} {
    if (!nivelString) {
        return {
            nivel1: false,
            nivel2Audit: false,
            nivel3Audit: false,
            nivel4Audit: false
        };
    }

    const levels = nivelString.split(',').map(n => parseInt(n.trim()));

    return {
        nivel1: levels.includes(1),
        nivel2Audit: levels.includes(2),
        nivel3Audit: levels.includes(3),
        nivel4Audit: levels.includes(4)
    };
}

// ===========================================================================================
// MAIN COMPONENT
// ===========================================================================================

export default function AuditablePoints() {
    // State management
    const [cuestionarios, setCuestionarios] = useState<QuaCuestionario[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Pagination state
    const [paginaActual, setPaginaActual] = useState(1);
    const [totalPaginas, setTotalPaginas] = useState(1);
    const [totalItems, setTotalItems] = useState(0);

    // Filter state
    const [filtros, setFiltros] = useState<FiltrosCuestionario>({});
    const [busqueda, setBusqueda] = useState('');
    const [filtroNivel, setFiltroNivel] = useState('');
    const [filtroArea, setFiltroArea] = useState('');
    const [filtroLinea, setFiltroLinea] = useState('');
    const [filtroOperacion, setFiltroOperacion] = useState('');

    // Dropdown data
    const [areas, setAreas] = useState<string[]>([]);
    const [lineas, setLineas] = useState<string[]>([]);
    const [operaciones, setOperaciones] = useState<string[]>([]);

    // Modal state
    const [showEditModal, setShowEditModal] = useState(false);
    const [showViewModal, setShowViewModal] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [currentId, setCurrentId] = useState<number | null>(null);
    const [currentIdPregunta, setCurrentIdPregunta] = useState('');

    // Form state
    const [formData, setFormData] = useState<CuestionarioFormData>({
        elemento: '',
        pregunta: '',
        planes: '',
        area: '',
        linea: '',
        operacion: '',
        nivel1: false,
        nivel2Audit: false,
        nivel3Audit: false,
        nivel4Audit: false,
        operador: false,
        auditor: false,
        identificacion: false,
        queja: false,
        nivel2: false,
        nivel3: false,
        nivel4: false,
        noParte: false,
        noCertificado: false,
        idUltimoCCN: false,
        ultimoQN: false
    });

    // View modal data
    const [viewData, setViewData] = useState<QuaCuestionario | null>(null);

    // ===========================================================================================
    // EFFECTS
    // ===========================================================================================

    useEffect(() => {
        loadDropdowns();
        cargarCuestionarios();
    }, [paginaActual]);

    // ===========================================================================================
    // DATA LOADING
    // ===========================================================================================

    const loadDropdowns = async () => {
        try {
            const [areasResult, lineasResult, operacionesResult] = await Promise.all([
                getAreas(),
                getLineas(),
                getOperaciones()
            ]);

            if (areasResult.success && areasResult.data) setAreas(areasResult.data);
            if (lineasResult.success && lineasResult.data) setLineas(lineasResult.data);
            if (operacionesResult.success && operacionesResult.data) setOperaciones(operacionesResult.data);
        } catch (err) {
            console.error('Error loading dropdowns:', err);
        }
    };

    const cargarCuestionarios = async () => {
        setLoading(true);
        setError(null);

        try {
            const result = await getCuestionarios(filtros, paginaActual);

            if (result.success && result.data) {
                setCuestionarios(result.data.data);
                setTotalItems(result.data.total);
                setTotalPaginas(result.data.totalPaginas);
            } else {
                setError(result.message || 'Error al cargar cuestionarios');
                setCuestionarios([]);
            }
        } catch (err: any) {
            setError('Error inesperado al cargar cuestionarios');
            console.error(err);
            setCuestionarios([]);
        } finally {
            setLoading(false);
        }
    };

    // ===========================================================================================
    // FILTER HANDLERS
    // ===========================================================================================

    const handleFiltrar = () => {
        const nuevosFiltros: FiltrosCuestionario = {};

        if (busqueda) nuevosFiltros.busqueda = busqueda;
        if (filtroNivel) nuevosFiltros.nivel = filtroNivel;
        if (filtroArea) nuevosFiltros.area = filtroArea;
        if (filtroLinea) nuevosFiltros.linea = filtroLinea;
        if (filtroOperacion) nuevosFiltros.operacion = filtroOperacion;

        setFiltros(nuevosFiltros);
        setPaginaActual(1);

        setTimeout(() => cargarCuestionarios(), 0);
    };

    const handleLimpiar = () => {
        setBusqueda('');
        setFiltroNivel('');
        setFiltroArea('');
        setFiltroLinea('');
        setFiltroOperacion('');

        setFiltros({});
        setPaginaActual(1);

        setTimeout(() => cargarCuestionarios(), 0);
    };

    // ===========================================================================================
    // CRUD HANDLERS
    // ===========================================================================================

    const handleNuevo = () => {
        clearForm();
        setIsEdit(false);
        setCurrentId(null);
        setCurrentIdPregunta('');
        setShowEditModal(true);
    };

    const handleVer = async (id: number) => {
        const result = await getCuestionarioById(id);
        if (result.success && result.data) {
            setViewData(result.data);
            setShowViewModal(true);
        } else {
            alert(result.message || 'Error al cargar detalles');
        }
    };

    const handleEditar = async (id: number) => {
        const result = await getCuestionarioById(id);
        if (result.success && result.data) {
            const data = result.data;

            // Parse nivel string to checkboxes
            const nivelCheckboxes = parseLevelString(data.Nivel);

            setFormData({
                elemento: data.Elemento || '',
                pregunta: data.Pregunta || '',
                planes: data.planes || '',
                area: data.Area || '',
                linea: data.Linea || '',
                operacion: data.Operacion || '',
                ...nivelCheckboxes,
                operador: data.operador || false,
                auditor: data.auditor || false,
                identificacion: data.identificacion || false,
                queja: data.queja || false,
                nivel2: data.nivel2 || false,
                nivel3: data.nivel3 || false,
                nivel4: data.nivel4 || false,
                noParte: data.noParte || false,
                noCertificado: data.noCertificado || false,
                idUltimoCCN: data.idUltimoCCN || false,
                ultimoQN: data.ultimoQN || false
            });

            setIsEdit(true);
            setCurrentId(id);
            setCurrentIdPregunta(data.idPregunta.toString());
            setShowEditModal(true);
        } else {
            alert(result.message || 'Error al cargar cuestionario');
        }
    };

    const handleEliminar = async (id: number) => {
        if (!confirm('¿Está seguro de eliminar este cuestionario?')) return;

        const result = await deleteCuestionario(id);
        if (result.success) {
            alert(result.message);
            cargarCuestionarios();
        } else {
            alert(result.message || 'Error al eliminar');
        }
    };

    const handleGuardar = async () => {
        // Validation
        const errors = validateForm();
        if (errors.length > 0) {
            alert(errors.join('\n'));
            return;
        }

        if (isEdit && currentId) {
            const result = await updateCuestionario(currentId, currentIdPregunta, formData);
            if (result.success) {
                alert(result.message);
                setShowEditModal(false);
                clearForm();
                cargarCuestionarios();
            } else {
                alert(result.message || 'Error al actualizar');
            }
        } else {
            const result = await createCuestionario(formData);
            if (result.success) {
                alert(result.message);
                setShowEditModal(false);
                clearForm();
                cargarCuestionarios();
            } else {
                alert(result.message || 'Error al crear');
            }
        }
    };

    // ===========================================================================================
    // HELPER FUNCTIONS
    // ===========================================================================================

    const validateForm = (): string[] => {
        const errors: string[] = [];

        if (!formData.elemento.trim()) errors.push('El campo Elemento es requerido');
        if (!formData.pregunta.trim()) errors.push('El campo Pregunta es requerido');
        if (!formData.area) errors.push('Debe seleccionar un Área');
        if (!formData.linea) errors.push('Debe seleccionar una Línea');
        if (!formData.operacion) errors.push('Debe seleccionar una Operación');

        if (!formData.nivel1 && !formData.nivel2Audit && !formData.nivel3Audit && !formData.nivel4Audit) {
            errors.push('Debe seleccionar al menos un nivel de auditoría');
        }

        return errors;
    };

    const clearForm = () => {
        setFormData({
            elemento: '',
            pregunta: '',
            planes: '',
            area: '',
            linea: '',
            operacion: '',
            nivel1: false,
            nivel2Audit: false,
            nivel3Audit: false,
            nivel4Audit: false,
            operador: false,
            auditor: false,
            identificacion: false,
            queja: false,
            nivel2: false,
            nivel3: false,
            nivel4: false,
            noParte: false,
            noCertificado: false,
            idUltimoCCN: false,
            ultimoQN: false
        });
    };

    const generateNivelBadges = (nivelString: string) => {
        if (!nivelString) return <span className="badge-nivel">N/A</span>;

        const levels = nivelString.split(',').map(n => parseInt(n.trim()));

        return (
            <>
                {levels.map(level => (
                    <span key={level} className={`badge-nivel badge-nivel-${level}`}>
                        N{level}
                    </span>
                ))}
            </>
        );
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
                <div className="mb-6 flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">Puntos Auditables</h1>
                        <p className="text-gray-600 mt-2">Gestión de cuestionarios de auditoría LPA</p>
                    </div>
                    <button
                        onClick={handleNuevo}
                        className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
                    >
                        + Nuevo Cuestionario
                    </button>
                </div>

                {/* Filters Panel */}
                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                    <h2 className="text-lg font-semibold text-gray-700 mb-4">Filtros</h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {/* Búsqueda General */}
                        <div className="lg:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Búsqueda General
                            </label>
                            <input
                                type="text"
                                value={busqueda}
                                onChange={(e) => setBusqueda(e.target.value)}
                                placeholder="Buscar en pregunta, área, línea, operación..."
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>

                        {/* Nivel */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Nivel
                            </label>
                            <input
                                type="text"
                                value={filtroNivel}
                                onChange={(e) => setFiltroNivel(e.target.value)}
                                placeholder="Ej: 1, 2, 3..."
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>

                        {/* Área */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Área
                            </label>
                            <select
                                value={filtroArea}
                                onChange={(e) => setFiltroArea(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                                <option value="">-- Todas las Áreas --</option>
                                {areas.map(area => (
                                    <option key={area} value={area}>{area}</option>
                                ))}
                            </select>
                        </div>

                        {/* Línea */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Línea
                            </label>
                            <select
                                value={filtroLinea}
                                onChange={(e) => setFiltroLinea(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                                <option value="">-- Todas las Líneas --</option>
                                {lineas.map(linea => (
                                    <option key={linea} value={linea}>{linea}</option>
                                ))}
                            </select>
                        </div>

                        {/* Operación */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Operación
                            </label>
                            <select
                                value={filtroOperacion}
                                onChange={(e) => setFiltroOperacion(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                                <option value="">-- Todas las Operaciones --</option>
                                {operaciones.map(op => (
                                    <option key={op} value={op}>{op}</option>
                                ))}
                            </select>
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
                        {error}
                    </div>
                )}

                {/* Loading State */}
                {loading ? (
                    <div className="text-center py-12">
                        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                        <p className="mt-4 text-gray-600">Cargando cuestionarios...</p>
                    </div>
                ) : (
                    <>
                        {/* Results Info */}
                        <div className="mb-4 text-sm text-gray-600">
                            Mostrando {inicio} - {fin} de {totalItems} registros
                        </div>

                        {/* Table */}
                        <div className="overflow-x-auto">
                            <table className="min-w-full bg-white border border-gray-200">
                                <thead className="bg-gray-100">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">ID</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Pregunta</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Área</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Línea</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Operación</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Nivel</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {cuestionarios.map((cuestionario) => (
                                        <tr key={cuestionario.id} className="hover:bg-gray-50">
                                            <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                                                {cuestionario.id}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900">
                                                {cuestionario.Pregunta}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900">
                                                {cuestionario.Area}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900">
                                                {cuestionario.Linea}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900">
                                                {cuestionario.Operacion}
                                            </td>
                                            <td className="px-4 py-3 text-sm">
                                                {generateNivelBadges(cuestionario.Nivel)}
                                            </td>
                                            <td className="px-4 py-3 text-sm">
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleVer(cuestionario.id)}
                                                        className="px-3 py-1 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded transition-colors"
                                                    >
                                                        Ver
                                                    </button>
                                                    <button
                                                        onClick={() => handleEditar(cuestionario.id)}
                                                        className="px-3 py-1 bg-yellow-100 hover:bg-yellow-200 text-yellow-700 rounded transition-colors"
                                                    >
                                                        Editar
                                                    </button>
                                                    <button
                                                        onClick={() => handleEliminar(cuestionario.id)}
                                                        className="px-3 py-1 bg-red-100 hover:bg-red-200 text-red-700 rounded transition-colors"
                                                    >
                                                        Eliminar
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {cuestionarios.length === 0 && (
                                <div className="text-center py-12 text-gray-500">
                                    No se encontraron cuestionarios
                                </div>
                            )}
                        </div>

                        {/* Pagination */}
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

            {/* Edit/Create Modal */}
            {showEditModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
                    <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full my-8">
                        <div className="p-6 border-b border-gray-200">
                            <h2 className="text-2xl font-bold text-gray-800">
                                {isEdit ? 'Editar Cuestionario' : 'Nuevo Cuestionario'}
                            </h2>
                        </div>

                        <div className="p-6 max-h-[70vh] overflow-y-auto">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Elemento */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Elemento <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.elemento}
                                        onChange={(e) => setFormData({ ...formData, elemento: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                {/* Pregunta */}
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Pregunta <span className="text-red-500">*</span>
                                    </label>
                                    <textarea
                                        value={formData.pregunta}
                                        onChange={(e) => setFormData({ ...formData, pregunta: e.target.value })}
                                        rows={3}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                {/* Planes */}
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Planes
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.planes}
                                        onChange={(e) => setFormData({ ...formData, planes: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                {/* Área */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Área <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        value={formData.area}
                                        onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="">-- Seleccionar Área --</option>
                                        {areas.map(area => (
                                            <option key={area} value={area}>{area}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Línea */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Línea <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        value={formData.linea}
                                        onChange={(e) => setFormData({ ...formData, linea: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="">-- Seleccionar Línea --</option>
                                        {lineas.map(linea => (
                                            <option key={linea} value={linea}>{linea}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Operación */}
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Operación <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        value={formData.operacion}
                                        onChange={(e) => setFormData({ ...formData, operacion: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="">-- Seleccionar Operación --</option>
                                        {operaciones.map(op => (
                                            <option key={op} value={op}>{op}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Grupo 1: Niveles de Auditoría */}
                                <div className="md:col-span-2 border-t pt-4 mt-4">
                                    <h3 className="text-lg font-semibold text-gray-800 mb-3">
                                        Niveles de Auditoría <span className="text-red-500">*</span>
                                    </h3>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                        <label className="flex items-center space-x-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={formData.nivel1}
                                                onChange={(e) => setFormData({ ...formData, nivel1: e.target.checked })}
                                                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                                            />
                                            <span className="text-sm text-gray-700">Nivel 1</span>
                                        </label>
                                        <label className="flex items-center space-x-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={formData.nivel2Audit}
                                                onChange={(e) => setFormData({ ...formData, nivel2Audit: e.target.checked })}
                                                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                                            />
                                            <span className="text-sm text-gray-700">Nivel 2</span>
                                        </label>
                                        <label className="flex items-center space-x-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={formData.nivel3Audit}
                                                onChange={(e) => setFormData({ ...formData, nivel3Audit: e.target.checked })}
                                                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                                            />
                                            <span className="text-sm text-gray-700">Nivel 3</span>
                                        </label>
                                        <label className="flex items-center space-x-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={formData.nivel4Audit}
                                                onChange={(e) => setFormData({ ...formData, nivel4Audit: e.target.checked })}
                                                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                                            />
                                            <span className="text-sm text-gray-700">Nivel 4</span>
                                        </label>
                                    </div>
                                </div>

                                {/* Grupo 2: Opciones Generales */}
                                <div className="md:col-span-2 border-t pt-4 mt-4">
                                    <h3 className="text-lg font-semibold text-gray-800 mb-3">Opciones Generales</h3>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                        <label className="flex items-center space-x-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={formData.operador}
                                                onChange={(e) => setFormData({ ...formData, operador: e.target.checked })}
                                                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                                            />
                                            <span className="text-sm text-gray-700">Operador</span>
                                        </label>
                                        <label className="flex items-center space-x-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={formData.auditor}
                                                onChange={(e) => setFormData({ ...formData, auditor: e.target.checked })}
                                                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                                            />
                                            <span className="text-sm text-gray-700">Auditor</span>
                                        </label>
                                        <label className="flex items-center space-x-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={formData.identificacion}
                                                onChange={(e) => setFormData({ ...formData, identificacion: e.target.checked })}
                                                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                                            />
                                            <span className="text-sm text-gray-700">Identificación</span>
                                        </label>
                                        <label className="flex items-center space-x-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={formData.queja}
                                                onChange={(e) => setFormData({ ...formData, queja: e.target.checked })}
                                                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                                            />
                                            <span className="text-sm text-gray-700">Queja</span>
                                        </label>
                                    </div>
                                </div>

                                {/* Grupo 3: Campos Requeridos Adicionales */}
                                <div className="md:col-span-2 border-t pt-4 mt-4">
                                    <h3 className="text-lg font-semibold text-gray-800 mb-3">Campos Requeridos Adicionales</h3>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                        <label className="flex items-center space-x-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={formData.nivel2}
                                                onChange={(e) => setFormData({ ...formData, nivel2: e.target.checked })}
                                                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                                            />
                                            <span className="text-sm text-gray-700">Nivel 2</span>
                                        </label>
                                        <label className="flex items-center space-x-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={formData.nivel3}
                                                onChange={(e) => setFormData({ ...formData, nivel3: e.target.checked })}
                                                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                                            />
                                            <span className="text-sm text-gray-700">Nivel 3</span>
                                        </label>
                                        <label className="flex items-center space-x-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={formData.nivel4}
                                                onChange={(e) => setFormData({ ...formData, nivel4: e.target.checked })}
                                                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                                            />
                                            <span className="text-sm text-gray-700">Nivel 4</span>
                                        </label>
                                    </div>
                                </div>

                                {/* Grupo 4: Campos de Manufactura Requeridos */}
                                <div className="md:col-span-2 border-t pt-4 mt-4">
                                    <h3 className="text-lg font-semibold text-gray-800 mb-3">Campos de Manufactura Requeridos</h3>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                        <label className="flex items-center space-x-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={formData.noParte}
                                                onChange={(e) => setFormData({ ...formData, noParte: e.target.checked })}
                                                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                                            />
                                            <span className="text-sm text-gray-700">No. Parte</span>
                                        </label>
                                        <label className="flex items-center space-x-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={formData.noCertificado}
                                                onChange={(e) => setFormData({ ...formData, noCertificado: e.target.checked })}
                                                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                                            />
                                            <span className="text-sm text-gray-700">No. Certificado</span>
                                        </label>
                                        <label className="flex items-center space-x-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={formData.idUltimoCCN}
                                                onChange={(e) => setFormData({ ...formData, idUltimoCCN: e.target.checked })}
                                                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                                            />
                                            <span className="text-sm text-gray-700">ID Último CCN</span>
                                        </label>
                                        <label className="flex items-center space-x-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={formData.ultimoQN}
                                                onChange={(e) => setFormData({ ...formData, ultimoQN: e.target.checked })}
                                                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                                            />
                                            <span className="text-sm text-gray-700">Último QN</span>
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
                            <button
                                onClick={() => {
                                    setShowEditModal(false);
                                    clearForm();
                                }}
                                className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-semibold transition-colors"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleGuardar}
                                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
                            >
                                Guardar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* View Modal */}
            {showViewModal && viewData && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-gray-200">
                            <h2 className="text-2xl font-bold text-gray-800">Detalles del Cuestionario</h2>
                        </div>

                        <div className="p-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm font-medium text-gray-500">ID</p>
                                    <p className="text-base text-gray-900">{viewData.id}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500">ID Pregunta</p>
                                    <p className="text-base text-gray-900">{viewData.idPregunta}</p>
                                </div>
                                <div className="col-span-2">
                                    <p className="text-sm font-medium text-gray-500">Elemento</p>
                                    <p className="text-base text-gray-900">{viewData.Elemento}</p>
                                </div>
                                <div className="col-span-2">
                                    <p className="text-sm font-medium text-gray-500">Pregunta</p>
                                    <p className="text-base text-gray-900">{viewData.Pregunta}</p>
                                </div>
                                <div className="col-span-2">
                                    <p className="text-sm font-medium text-gray-500">Planes</p>
                                    <p className="text-base text-gray-900">{viewData.planes || 'N/A'}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Área</p>
                                    <p className="text-base text-gray-900">{viewData.Area}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Línea</p>
                                    <p className="text-base text-gray-900">{viewData.Linea}</p>
                                </div>
                                <div className="col-span-2">
                                    <p className="text-sm font-medium text-gray-500">Operación</p>
                                    <p className="text-base text-gray-900">{viewData.Operacion}</p>
                                </div>
                                <div className="col-span-2">
                                    <p className="text-sm font-medium text-gray-500">Nivel</p>
                                    <div>{generateNivelBadges(viewData.Nivel)}</div>
                                </div>
                            </div>
                        </div>

                        <div className="p-6 border-t border-gray-200 flex justify-end">
                            <button
                                onClick={() => setShowViewModal(false)}
                                className="px-6 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-semibold transition-colors"
                            >
                                Cerrar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* CSS Styles */}
            <style jsx>{`
                .badge-nivel {
                    display: inline-block;
                    padding: 0.25rem 0.5rem;
                    border-radius: 0.25rem;
                    font-size: 0.75rem;
                    font-weight: 600;
                    margin-right: 0.25rem;
                }

                .badge-nivel-1 {
                    background-color: #dbeafe;
                    color: #1e40af;
                }

                .badge-nivel-2 {
                    background-color: #d1fae5;
                    color: #065f46;
                }

                .badge-nivel-3 {
                    background-color: #fef3c7;
                    color: #92400e;
                }

                .badge-nivel-4 {
                    background-color: #fecaca;
                    color: #991b1b;
                }
            `}</style>
        </div>
    );
}
