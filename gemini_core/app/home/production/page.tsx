import { Navbar } from '@/components/layout/Navbar';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export default function ProductionPage() {
    return (
        <div className="min-h-screen flex flex-col bg-gray-50">
            <Navbar />
            <Header title="Production Department" description="Manufacturing Operations" />

            <main className="flex-grow py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <div className="bg-white rounded-lg shadow p-6">
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">
                            Production Dashboard
                        </h2>
                        <p className="text-gray-600">Production planning, scheduling, and manufacturing operations management.</p>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
