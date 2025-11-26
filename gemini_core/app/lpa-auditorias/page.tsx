'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
    checkAuditStatus,
    getScheduledAudit,
    validateEmployee,
    getEmployeeCertifications,
    saveCancellation,
    clearCancellation,
    type ScheduledAudit,
    type Certification
} from '@/lib/actions/lpa-flow';

export default function LPAAuditPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const idResponsable = searchParams.get('idResponsable');

    // State
    const [loading, setLoading] = useState(true);
    const [auditData, setAuditData] = useState<ScheduledAudit | null>(null);
    const [employeeId, setEmployeeId] = useState('');
    const [employeeName, setEmployeeName] = useState('');
    const [certifications, setCertifications] = useState<Certification[]>([]);
    const [showCertModal, setShowCertModal] = useState(false);
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [showExistingCancelModal, setShowExistingCancelModal] = useState(false);
    const [showDoneModal, setShowDoneModal] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Cancellation Form
    const [cancelReason, setCancelReason] = useState('');
    const [cancelImage, setCancelImage] = useState<string>('');

    // User Session Mock (Replace with actual session)
    const [username, setUsername] = useState<string>('');

    useEffect(() => {
        // Get user from local storage or session
        const userData = localStorage.getItem('userData');
        if (userData) {
            const parsed = JSON.parse(userData);
            setUsername(parsed.username || 'Usuario Test');
        }
    }, []);

    useEffect(() => {
        if (username && idResponsable) {
            initializeAudit();
        } else if (!idResponsable) {
            setError('Falta el parámetro idResponsable en la URL.');
            setLoading(false);
        }
    }, [username, idResponsable]);

    const initializeAudit = async () => {
        setLoading(true);
        try {
            // 1. Check Status
            const statusRes = await checkAuditStatus(username);
            if (!statusRes.success) throw new Error(statusRes.message);

            if (statusRes.data?.realizadaHoy) {
                setShowDoneModal(true);
                setLoading(false);
                return;
            }

            if (statusRes.data?.enCurso) {
                // Redirect to results/continue
                // For now, we'll just show a message or redirect
                router.push('/home/quality/lpa/auditoria-preguntas');
                return;
            }

            if (statusRes.data?.tieneCancelacionHoy) {
                setShowExistingCancelModal(true);
            }

            // 2. Load Scheduled Audit
            if (idResponsable) {
                const auditRes = await getScheduledAudit(idResponsable);
                if (auditRes.success && auditRes.data) {
                    setAuditData(auditRes.data);
                } else {
                    setError(auditRes.message || 'No se encontró auditoría programada.');
                }
            }

        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleValidateEmployee = async () => {
        if (!employeeId) return;

        try {
            const res = await validateEmployee(employeeId);
            if (res.success && res.data?.isValid) {
                setEmployeeName(res.data.nombre || 'Empleado Verificado');
                setError(null);
            } else {
                setEmployeeName('');
                setError(res.data?.message || res.message || 'Error al validar empleado');
            }
        } catch (err: any) {
            setError(err.message);
        }
    };

    const handleViewCertifications = async () => {
        if (!employeeId) {
            setError('Ingrese un número de empleado primero.');
            return;
        }

        try {
            const res = await getEmployeeCertifications(employeeId);
            if (res.success && res.data) {
                setCertifications(res.data);
                setShowCertModal(true);
            } else {
                setError(res.message || 'Error al obtener certificaciones');
            }
        } catch (err: any) {
            setError(err.message);
        }
    };

    const handleStartAudit = async () => {
        if (!employeeName) {
            setError('Debe validar el empleado antes de iniciar.');
            return;
        }

        try {
            // Clear cancellation if exists (handled by modal logic usually, but here as safeguard)
            if (showExistingCancelModal) {
                await clearCancellation(username);
            }

            // Save context to session/local storage
            sessionStorage.setItem('currentAudit', JSON.stringify({
                ...auditData,
                employeeId,
                employeeName
            }));

            // Redirect
            router.push('/home/quality/lpa/auditoria-preguntas');

        } catch (err: any) {
            setError(err.message);
        }
    };

    const handleCancelAudit = async () => {
        if (!cancelReason || cancelReason.length < 10) {
            alert('El motivo debe tener al menos 10 caracteres.');
            return;
        }
        if (!cancelImage) {
            alert('Debe adjuntar una imagen de evidencia.');
            return;
        }

        try {
            const res = await saveCancellation(username, cancelReason, cancelImage, idResponsable || '');
            if (res.success) {
                alert('Auditoría cancelada correctamente.');
                router.push('/login');
            } else {
                alert(res.message);
            }
        } catch (err: any) {
            alert(err.message);
        }
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setCancelImage(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    if (loading) {
        return <div className="flex justify-center items-center h-screen">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>;
    }

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto bg-white rounded-lg shadow-xl overflow-hidden">
                {/* Header */}
                <div className="bg-blue-600 px-6 py-4">
                    <h2 className="text-2xl font-bold text-white">Auditoría LPA - Inicio</h2>
                    <p className="text-blue-100">Bienvenido, {username}</p>
                </div>

                <div className="p-6 space-y-6">
                    {/* Error Message */}
                    {error && (
                        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative">
                            <span className="block sm:inline">{error}</span>
                        </div>
                    )}

                    {/* Audit Info */}
                    {auditData && (
                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                            <h3 className="text-lg font-semibold text-gray-800 mb-3">Detalles de Auditoría</h3>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div><span className="font-medium">Área:</span> {auditData.area}</div>
                                <div><span className="font-medium">Línea:</span> {auditData.linea}</div>
                                <div><span className="font-medium">Operación:</span> {auditData.nombreOperacion}</div>
                                <div><span className="font-medium">Nivel:</span> {auditData.nivel}</div>
                            </div>
                        </div>
                    )}

                    {/* Employee Validation */}
                    <div className="space-y-4">
                        <label className="block text-sm font-medium text-gray-700">
                            Número de Empleado a Auditar
                        </label>
                        <div className="flex gap-3">
                            <input
                                type="text"
                                value={employeeId}
                                onChange={(e) => {
                                    const val = e.target.value.replace(/\D/g, '').slice(0, 7);
                                    setEmployeeId(val);
                                    setEmployeeName(''); // Reset validation on change
                                }}
                                placeholder="Ej: 1234567"
                                className="flex-1 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2"
                            />
                            <button
                                onClick={handleValidateEmployee}
                                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
                            >
                                Validar
                            </button>
                        </div>

                        {employeeName && (
                            <div className="flex items-center justify-between bg-green-50 p-3 rounded-md border border-green-200">
                                <span className="text-green-800 font-medium">✅ {employeeName}</span>
                                <button
                                    onClick={handleViewCertifications}
                                    className="text-blue-600 hover:text-blue-800 text-sm font-medium underline"
                                >
                                    Ver Certificaciones
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-4 pt-4 border-t border-gray-200">
                        <button
                            onClick={handleStartAudit}
                            disabled={!employeeName}
                            className="flex-1 bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            INICIAR AUDITORÍA
                        </button>
                        <button
                            onClick={() => setShowCancelModal(true)}
                            className="px-6 py-3 border border-red-300 text-red-600 rounded-lg font-medium hover:bg-red-50 transition-colors"
                        >
                            Cancelar
                        </button>
                    </div>
                </div>
            </div>

            {/* MODALS */}

            {/* Certifications Modal */}
            {showCertModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
                        <h3 className="text-xl font-bold mb-4">Certificaciones: {employeeName}</h3>
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Certificado</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Rango</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Vencimiento</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {certifications.map((cert) => (
                                    <tr key={cert.id}>
                                        <td className="px-4 py-2">{cert.nombreCertificado}</td>
                                        <td className="px-4 py-2">{cert.rango}</td>
                                        <td className="px-4 py-2">{cert.fechaVence}</td>
                                        <td className="px-4 py-2">
                                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${cert.status === 'Vigente' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                                }`}>
                                                {cert.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <div className="mt-6 flex justify-end">
                            <button
                                onClick={() => setShowCertModal(false)}
                                className="bg-gray-200 text-gray-800 px-4 py-2 rounded hover:bg-gray-300"
                            >
                                Cerrar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Cancellation Modal */}
            {showCancelModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 max-w-md w-full">
                        <h3 className="text-xl font-bold mb-4 text-red-600">Cancelar Auditoría</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Motivo (min 10 caracteres)</label>
                                <textarea
                                    value={cancelReason}
                                    onChange={(e) => setCancelReason(e.target.value)}
                                    className="w-full border rounded-md p-2"
                                    rows={3}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Evidencia (Imagen)</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageUpload}
                                    className="w-full"
                                />
                            </div>
                            <div className="flex gap-3 mt-4">
                                <button
                                    onClick={handleCancelAudit}
                                    className="flex-1 bg-red-600 text-white py-2 rounded hover:bg-red-700"
                                >
                                    Confirmar Cancelación
                                </button>
                                <button
                                    onClick={() => setShowCancelModal(false)}
                                    className="flex-1 bg-gray-200 text-gray-800 py-2 rounded hover:bg-gray-300"
                                >
                                    Volver
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Already Done Modal */}
            {showDoneModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 max-w-md w-full text-center">
                        <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
                            <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">¡Auditoría Completada!</h3>
                        <p className="text-sm text-gray-500 mb-6">
                            Ya has realizado tu auditoría programada para el día de hoy.
                        </p>
                        <button
                            onClick={() => router.push('/login')}
                            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
                        >
                            Aceptar
                        </button>
                    </div>
                </div>
            )}

            {/* Existing Cancellation Modal */}
            {showExistingCancelModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 max-w-md w-full">
                        <h3 className="text-lg font-bold text-gray-900 mb-2">Cancelación Detectada</h3>
                        <p className="text-sm text-gray-500 mb-6">
                            Existe una cancelación registrada para hoy. ¿Deseas continuar con la auditoría (esto borrará la cancelación) o mantenerla cancelada?
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowExistingCancelModal(false)}
                                className="flex-1 bg-green-600 text-white py-2 rounded hover:bg-green-700"
                            >
                                Continuar Auditoría
                            </button>
                            <button
                                onClick={() => router.push('/login')}
                                className="flex-1 bg-gray-200 text-gray-800 py-2 rounded hover:bg-gray-300"
                            >
                                Salir
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
