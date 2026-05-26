import '../globals.css';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
    title: 'Admin - Hazard Perception Test',
    description: 'Admin tools for managing the hazard perception test',
};

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className={`min-h-screen bg-slate-50 text-slate-900 ${inter.className}`}>
            <nav className="border-b border-slate-200 bg-white/80 backdrop-blur-md px-6 py-4 flex items-center justify-between sticky top-0 z-50">
                <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                        <div className="w-3 h-3 rounded-full bg-blue-600 animate-pulse" />
                    </div>
                    <span className="font-semibold text-lg tracking-tight text-slate-900">Surakshith Yaathra Admin</span>
                </div>
                <div className="flex space-x-6 text-sm font-medium">
                    <a href="/admin/upload" className="text-slate-600 hover:text-blue-600 transition-colors">Videos</a>
                    <a href="/admin/results" className="text-slate-600 hover:text-blue-600 transition-colors">Results</a>
                </div>
            </nav>
            <main className="p-8 max-w-7xl mx-auto">
                {children}
            </main>
        </div>
    );
}
