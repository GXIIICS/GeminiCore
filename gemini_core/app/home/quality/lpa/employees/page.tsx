'use client';

import React, { useState, useEffect } from 'react';
import {
    getAllEmpleadosLPA,
    insertEmpleadoLPA,
    updateEmpleadoLPA,
    deleteEmpleadoLPA,
    getUsuariosWeb,
    getDistinctResponsables,
    getDistinctDepartamentos,
    getDistinctPuestos,
    getDistinctTurnos,
    getDistinctSupervisores,
    getDistinctAreas
} from '@/lib/actions/empleadosLPA';

// ===========================================================================================
// TYPES & INTERFACES
// ===========================================================================================

interface EmpleadoLPAData {
    id: number;
    responsable: string;
    departamento: string;
    puesto: string;
    turno: string;
    supervisor: string;
    nivel: number;
    area: string;
    status: string;
    numeroEmpleado: string;
    idUsuarioWeb: number | null;
    username: string;
}

interface FormData {
    responsable: string;
    departamento: string;
    puesto: string;
    turno: string;
    supervisor: string;
    nivel: number;
    area: string;
    numeroEmpleado: string;
    idUsuarioWeb: number | null;
}

interface UsuarioWeb {
    id: number;
    username: string;
}

// ===========================================================================================
// MAIN COMPONENT
// ===========================================================================================

export default function EmpleadosLPA() {
    // State management
    const [empleados, setEmpleados] = useState<EmpleadoLPAData[]>([]);
    const [filteredEmpleados, setFilteredEmpleados] = useState<EmpleadoLPAData[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    // Form state
    const [showModal, setShowModal] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentId, setCurrentId] = useState<number | null>(null);
    const [formData, setFormData] = useState<FormData>({
        responsable: '',
        departamento: '',
        puesto: '',
        turno: '',
        supervisor: '',
        nivel: 0,
        area: '',
        numeroEmpleado: '',
        idUsuarioWeb: null
    });

    // Autocomplete data
    const [usuariosWeb, setUsuariosWeb] = useState<UsuarioWeb[]>([]);
    const [responsables, setResponsables] = useState<string[]>([]);
    const [departamentos, setDepartamentos] = useState<string[]>([]);
    const [puestos, setPuestos] = useState<string[]>([]);
    const [turnos, setTurnos] = useState<string[]>([]);
    const [supervisores, setSupervisores] = useState<string[]>([]);
    const [areas, setAreas] = useState<string[]>([]);

    // Delete confirmation
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteId, setDeleteId] = useState<number | null>(null);

    // ===========================================================================================
    // EFFECTS
    // ===========================================================================================

    useEffect(() => {
        loadData();
        loadAutocompleteData();
    }, []);

    useEffect(() => {
        filterEmpleados();
    }, [searchTerm, empleados]);

    // ===========================================================================================
    // DATA LOADING
    // ===========================================================================================

    const loadData = async () => {
        setLoading(true);
        setError(null);
        try {
            const result = await getAllEmpleadosLPA();
            if (result.success) {
                setEmpleados(result.data || []);
            } else {
                setError(result.message || 'Error al cargar empleados');
            }
        } catch (err: any) {
            setError('Error inesperado al cargar empleados');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const loadAutocompleteData = async () => {
        try {
            const [
                usuariosResult,
                responsablesResult,
                departamentosResult,
                puestosResult,
                turnosResult,
                supervisoresResult,
                areasResult
            ] = await Promise.all([
                getUsuariosWeb(),
                getDistinctResponsables(),
                getDistinctDepartamentos(),
                getDistinctPuestos(),
                getDistinctTurnos(),
                getDistinctSupervisores(),
                getDistinctAreas()
            ]);

            if (usuariosResult.success) setUsuariosWeb(usuariosResult.data || []);
            if (responsablesResult.success) setResponsables(responsablesResult.data || []);
            if (departamentosResult.success) setDepartamentos(departamentosResult.data || []);
            if (puestosResult.success) setPuestos(puestosResult.data || []);
            if (turnosResult.success) setTurnos(turnosResult.data || []);
            if (supervisoresResult.success) setSupervisores(supervisoresResult.data || []);
            if (areasResult.success) setAreas(areasResult.data || []);
        } catch (err) {
            console.error('Error loading autocomplete data:', err);
        }
    };

    // ===========================================================================================
    // FILTERING
    // ===========================================================================================

    const filterEmpleados = () => {
        if (!searchTerm.trim()) {
            setFilteredEmpleados(empleados);
            return;
        }

        const term = searchTerm.toLowerCase();
        const filtered = empleados.filter(emp =>
            emp.responsable.toLowerCase().includes(term) ||
            emp.departamento.toLowerCase().includes(term) ||
            emp.puesto.toLowerCase().includes(term) ||
            emp.turno.toLowerCase().includes(term) ||
            emp.supervisor.toLowerCase().includes(term) ||
            emp.area.toLowerCase().includes(term) ||
            emp.numeroEmpleado.toLowerCase().includes(term)
        );
        setFilteredEmpleados(filtered);
    };

    // ===========================================================================================
    // CRUD OPERATIONS
    // ===========================================================================================

    const handleCreate = () => {
        setEditMode(false);
        setCurrentId(null);
        setFormData({
            responsable: '',
            departamento: '',
            puesto: '',
            turno: '',
            supervisor: '',
            nivel: 0,
            area: '',
            numeroEmpleado: '',
            idUsuarioWeb: null
        });
        setShowModal(true);
    };

    const handleEdit = (empleado: EmpleadoLPAData) => {
        setEditMode(true);
        setCurrentId(empleado.id);
        setFormData({
            responsable: empleado.responsable,
            departamento: empleado.departamento,
            puesto: empleado.puesto,
            turno: empleado.turno,
            supervisor: empleado.supervisor,
            nivel: empleado.nivel,
            area: empleado.area,
            numeroEmpleado: empleado.numeroEmpleado,
            idUsuarioWeb: empleado.idUsuarioWeb
        });
        setShowModal(true);
    };

    const handleDelete = (id: number) => {
        setDeleteId(id);
        setShowDeleteModal(true);
    };

    const confirmDelete = async () => {
        if (deleteId === null) return;

        try {
            const result = await deleteEmpleadoLPA(deleteId);
            if (result.success) {
                await loadData();
                setShowDeleteModal(false);
                setDeleteId(null);
            } else {
                alert(result.message || 'Error al eliminar empleado');
            }
        } catch (err: any) {
            alert('Error inesperado al eliminar empleado');
            console.error(err);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            let result;
            if (editMode && currentId !== null) {
                result = await updateEmpleadoLPA(currentId, formData);
            } else {
                result = await insertEmpleadoLPA(formData);
            }

            if (result.success) {
                await loadData();
                await loadAutocompleteData(); // Refresh autocomplete data
                setShowModal(false);
            } else {
                alert(result.message || 'Error al guardar empleado');
            }
        } catch (err: any) {
            alert('Error inesperado al guardar empleado');
            console.error(err);
        }
    };

    // ===========================================================================================
    // RENDER
    // ===========================================================================================

    return (
        <div className="container mx-auto p-6">
            <div className="bg-white rounded-lg shadow-lg p-6">
                {/* Header */}
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-800">Empleados LPA</h1>
                    <button
                        onClick={handleCreate}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold transition-colors"
                    >
                        + Nuevo Empleado
                    </button>
                </div>

                {/* Search Bar */}
                <div className="mb-6">
                    <input
                        type="text"
                        placeholder="Buscar por nombre, departamento, puesto, turno, supervisor, área o número de empleado..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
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
                        <p className="mt-4 text-gray-600">Cargando empleados...</p>
                    </div>
                ) : (
                    <>
                        {/* Results Count */}
                        <div className="mb-4 text-sm text-gray-600">
                            Mostrando {filteredEmpleados.length} de {empleados.length} empleados
                        </div>

                        {/* Table */}
                        <div className="overflow-x-auto">
                            <table className="min-w-full bg-white border border-gray-200">
                                <thead className="bg-gray-100">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">ID</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Responsable</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Departamento</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Puesto</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Turno</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Supervisor</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Nivel</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Área</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">No. Empleado</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Usuario Web</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {filteredEmpleados.map((empleado) => (
                                        <tr key={empleado.id} className="hover:bg-gray-50">
                                            <td className="px-4 py-3 text-sm text-gray-900">{empleado.id}</td>
                                            <td className="px-4 py-3 text-sm text-gray-900">{empleado.responsable}</td>
                                            <td className="px-4 py-3 text-sm text-gray-900">{empleado.departamento}</td>
                                            <td className="px-4 py-3 text-sm text-gray-900">{empleado.puesto}</td>
                                            <td className="px-4 py-3 text-sm text-gray-900">{empleado.turno}</td>
                                            <td className="px-4 py-3 text-sm text-gray-900">{empleado.supervisor}</td>
                                            <td className="px-4 py-3 text-sm text-gray-900">{empleado.nivel}</td>
                                            <td className="px-4 py-3 text-sm text-gray-900">{empleado.area}</td>
                                            <td className="px-4 py-3 text-sm text-gray-900">{empleado.numeroEmpleado}</td>
                                            <td className="px-4 py-3 text-sm text-gray-900">{empleado.username || '-'}</td>
                                            <td className="px-4 py-3 text-sm">
                                                <button
                                                    onClick={() => handleEdit(empleado)}
                                                    className="text-blue-600 hover:text-blue-800 mr-3 font-medium"
                                                >
                                                    Editar
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(empleado.id)}
                                                    className="text-red-600 hover:text-red-800 font-medium"
                                                >
                                                    Eliminar
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {filteredEmpleados.length === 0 && (
                                <div className="text-center py-12 text-gray-500">
                                    No se encontraron empleados
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>

            {/* Create/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <h2 className="text-2xl font-bold mb-6 text-gray-800">
                                {editMode ? 'Editar Empleado LPA' : 'Nuevo Empleado LPA'}
                            </h2>

                            <form onSubmit={handleSubmit}>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {/* Responsable */}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Responsable *
                                        </label>
                                        <input
                                            type="text"
                                            list="responsables-list"
                                            value={formData.responsable}
                                            onChange={(e) => setFormData({ ...formData, responsable: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            required
                                        />
                                        <datalist id="responsables-list">
                                            {responsables.map((r, i) => <option key={i} value={r} />)}
                                        </datalist>
                                    </div>

                                    {/* Departamento */}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Departamento *
                                        </label>
                                        <input
                                            type="text"
                                            list="departamentos-list"
                                            value={formData.departamento}
                                            onChange={(e) => setFormData({ ...formData, departamento: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            required
                                        />
                                        <datalist id="departamentos-list">
                                            {departamentos.map((d, i) => <option key={i} value={d} />)}
                                        </datalist>
                                    </div>

                                    {/* Puesto */}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Puesto *
                                        </label>
                                        <input
                                            type="text"
                                            list="puestos-list"
                                            value={formData.puesto}
                                            onChange={(e) => setFormData({ ...formData, puesto: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            required
                                        />
                                        <datalist id="puestos-list">
                                            {puestos.map((p, i) => <option key={i} value={p} />)}
                                        </datalist>
                                    </div>

                                    {/* Turno */}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Turno *
                                        </label>
                                        <input
                                            type="text"
                                            list="turnos-list"
                                            value={formData.turno}
                                            onChange={(e) => setFormData({ ...formData, turno: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            required
                                        />
                                        <datalist id="turnos-list">
                                            {turnos.map((t, i) => <option key={i} value={t} />)}
                                        </datalist>
                                    </div>

                                    {/* Supervisor */}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Supervisor *
                                        </label>
                                        <input
                                            type="text"
                                            list="supervisores-list"
                                            value={formData.supervisor}
                                            onChange={(e) => setFormData({ ...formData, supervisor: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            required
                                        />
                                        <datalist id="supervisores-list">
                                            {supervisores.map((s, i) => <option key={i} value={s} />)}
                                        </datalist>
                                    </div>

                                    {/* Nivel */}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Nivel *
                                        </label>
                                        <input
                                            type="number"
                                            value={formData.nivel}
                                            onChange={(e) => setFormData({ ...formData, nivel: parseInt(e.target.value) || 0 })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            required
                                            min="0"
                                        />
                                    </div>

                                    {/* Área */}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Área *
                                        </label>
                                        <input
                                            type="text"
                                            list="areas-list"
                                            value={formData.area}
                                            onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            required
                                        />
                                        <datalist id="areas-list">
                                            {areas.map((a, i) => <option key={i} value={a} />)}
                                        </datalist>
                                    </div>

                                    {/* Número de Empleado */}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Número de Empleado *
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.numeroEmpleado}
                                            onChange={(e) => setFormData({ ...formData, numeroEmpleado: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            required
                                        />
                                    </div>

                                    {/* Usuario Web */}
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Usuario Web (Opcional)
                                        </label>
                                        <select
                                            value={formData.idUsuarioWeb || ''}
                                            onChange={(e) => setFormData({
                                                ...formData,
                                                idUsuarioWeb: e.target.value ? parseInt(e.target.value) : null
                                            })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        >
                                            <option value="">-- Sin usuario web --</option>
                                            {usuariosWeb.map((u) => (
                                                <option key={u.id} value={u.id}>
                                                    {u.username}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                {/* Form Actions */}
                                <div className="flex justify-end gap-3 mt-6">
                                    <button
                                        type="button"
                                        onClick={() => setShowModal(false)}
                                        className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-semibold transition-colors"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
                                    >
                                        {editMode ? 'Actualizar' : 'Crear'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
                        <h2 className="text-xl font-bold mb-4 text-gray-800">Confirmar Eliminación</h2>
                        <p className="text-gray-600 mb-6">
                            ¿Está seguro que desea desactivar este empleado? Esta acción cambiará el estado a "BAJA".
                        </p>
                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() => setShowDeleteModal(false)}
                                className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-semibold transition-colors"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={confirmDelete}
                                className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors"
                            >
                                Eliminar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
