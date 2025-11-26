'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

interface SubMenuItem {
    name: string;
    href: string;
}

interface QualityMenuItem {
    name: string;
    href: string;
    submenu?: SubMenuItem[];
}

export function Navbar() {
    const router = useRouter();
    const [openDropdown, setOpenDropdown] = useState<string | null>(null);
    const [expandedSubmenu, setExpandedSubmenu] = useState<string | null>(null);

    const qualitySubmenu: QualityMenuItem[] = [
        {
            name: 'LPA',
            href: '/home/quality/lpa',
            submenu: [
                { name: 'Empleados', href: '/home/quality/lpa/employees' },
                { name: 'Puntos Auditables', href: '/home/quality/lpa/auditablePoints' },
                { name: 'Incidencias', href: '/home/quality/lpa/findings' },
                { name: 'Resultados', href: '/home/quality/lpa/results' },
                { name: 'Cancelaciones', href: '/home/quality/lpa/cancellations' },
            ]
        },
        { name: '5S', href: '/quality/5s' },
        {
            name: 'Validaciones',
            href: '/quality/validaciones',
            submenu: [
                { name: 'Dimensional', href: '/quality/validaciones/dimensional' },
                { name: 'Prueba Eléctrica', href: '/quality/validaciones/prueba-electrica' },
                { name: 'Torque', href: '/quality/validaciones/torque' },
            ]
        },
        { name: 'DockAudit', href: '/quality/dock-audit' },
    ];

    const departments = [
        { name: 'SJB', href: '/home/sjb' },
        { name: 'Quality', href: '/quality' },
        { name: 'Engineering', href: '/home/engineering' },
        { name: 'Maintenance', href: '/home/maintenance' },
        { name: 'Materials', href: '/home/materials' },
        { name: 'Production', href: '/home/production' },
        { name: 'RRHH/EHS', href: '/home/rrhh-ehs' },
        { name: 'TI', href: '/home/ti' },
    ];

    const handleLogout = () => {
        localStorage.removeItem('userData');
        router.push('/login');
    };

    const toggleDropdown = (menu: string) => {
        setOpenDropdown(openDropdown === menu ? null : menu);
        setExpandedSubmenu(null);
    };

    const toggleSubmenu = (itemName: string) => {
        setExpandedSubmenu(expandedSubmenu === itemName ? null : itemName);
    };

    return (
        <nav className="bg-white border-b border-gray-200 sticky top-0 z-30">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex">
                        <div className="flex-shrink-0 flex items-center">
                            <Link href="/home" className="text-xl font-bold text-gray-800">
                                GeminiCore
                            </Link>
                        </div>
                        <div className="hidden sm:ml-6 sm:flex sm:space-x-4">
                            {/* Department Links */}
                            {departments.map((dept) => {
                                if (dept.name === 'Quality') {
                                    return (
                                        <div key={dept.href} className="relative">
                                            <button
                                                onClick={() => toggleDropdown('quality')}
                                                className="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
                                            >
                                                Quality
                                                <svg className="ml-1 h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                                                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                                </svg>
                                            </button>
                                            {openDropdown === 'quality' && (
                                                <div className="absolute right-0 mt-2 w-64 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-50">
                                                    <div className="py-1">
                                                        {qualitySubmenu.map((item) => (
                                                            <div key={item.href}>
                                                                {item.submenu ? (
                                                                    <div>
                                                                        <button
                                                                            onClick={() => toggleSubmenu(item.name)}
                                                                            className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 font-medium flex items-center justify-between"
                                                                        >
                                                                            <span>{item.name}</span>
                                                                            <svg
                                                                                className={`ml-2 h-4 w-4 transition-transform ${expandedSubmenu === item.name ? 'rotate-180' : ''}`}
                                                                                fill="currentColor"
                                                                                viewBox="0 0 20 20"
                                                                            >
                                                                                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                                                            </svg>
                                                                        </button>
                                                                        {expandedSubmenu === item.name && (
                                                                            <div className="pl-4 bg-gray-50">
                                                                                {item.submenu.map((subitem) => (
                                                                                    <Link
                                                                                        key={subitem.href}
                                                                                        href={subitem.href}
                                                                                        className="block px-4 py-1.5 text-xs text-gray-600 hover:bg-gray-100"
                                                                                        onClick={() => {
                                                                                            setOpenDropdown(null);
                                                                                            setExpandedSubmenu(null);
                                                                                        }}
                                                                                    >
                                                                                        • {subitem.name}
                                                                                    </Link>
                                                                                ))}
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                ) : (
                                                                    <Link
                                                                        href={item.href}
                                                                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 font-medium"
                                                                        onClick={() => {
                                                                            setOpenDropdown(null);
                                                                            setExpandedSubmenu(null);
                                                                        }}
                                                                    >
                                                                        {item.name}
                                                                    </Link>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                }

                                return (
                                    <Link
                                        key={dept.href}
                                        href={dept.href}
                                        className="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
                                    >
                                        {dept.name}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>

                    {/* Right side - Session controls */}
                    <div className="hidden sm:ml-6 sm:flex sm:items-center space-x-4">
                        <Link
                            href="/login"
                            className="text-gray-500 hover:text-gray-700 px-3 py-2 rounded-md text-sm font-medium"
                        >
                            Sign In
                        </Link>
                        <button
                            onClick={handleLogout}
                            className="bg-red-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                        >
                            Sign Out
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
}
