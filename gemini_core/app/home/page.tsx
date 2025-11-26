import { Navbar } from '@/components/layout/Navbar';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { AIAssistant } from '@/components/layout/AIAssistant';

export default function HomePage() {
    return (
        <div className="min-h-screen flex flex-col bg-gray-50">
            <Navbar />
            <Header title="Welcome to GeminiCore" description="Your dashboard and control center" />

            {/* AI Assistant */}
            <AIAssistant />

            <main className="flex-grow py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {/* Dashboard Cards */}
                        <div className="bg-white rounded-lg shadow p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">Quick Stats</h3>
                            <p className="text-gray-600">View your latest statistics and metrics</p>
                        </div>

                        <div className="bg-white rounded-lg shadow p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">Recent Activity</h3>
                            <p className="text-gray-600">Check your recent actions and updates</p>
                        </div>

                        <div className="bg-white rounded-lg shadow p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">Notifications</h3>
                            <p className="text-gray-600">Stay updated with important alerts</p>
                        </div>

                        <div className="bg-white rounded-lg shadow p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">Reports</h3>
                            <p className="text-gray-600">Generate and view your reports</p>
                        </div>

                        <div className="bg-white rounded-lg shadow p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">Settings</h3>
                            <p className="text-gray-600">Manage your account and preferences</p>
                        </div>

                        <div className="bg-white rounded-lg shadow p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">Help & Support</h3>
                            <p className="text-gray-600">Get assistance and documentation</p>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
