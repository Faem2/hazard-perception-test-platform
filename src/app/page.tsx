import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function Home() {
    return (
        <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-8 relative overflow-hidden bg-gradient-flow bg-[linear-gradient(45deg,#0f172a,#1e1b4b,#0f172a,#2d1b69)]">

            {/* Top Navigation Bar */}
            <div className="absolute top-0 left-0 w-full p-6 md:p-8 flex justify-between items-center z-50">
                {/* Branding (Top Left) */}
                <div className="flex items-center gap-3 md:gap-4 group cursor-default">
                    <div className="relative w-12 h-12 md:w-14 md:h-14 bg-slate-800/80 backdrop-blur-sm border border-slate-700/50 rounded-xl flex items-center justify-center shadow-lg group-hover:bg-slate-800 transition-colors">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="text-blue-400 group-hover:scale-110 transition-transform duration-500 w-6 h-6 md:w-8 md:h-8"
                        >
                            <path d="M14 6h-2a4 4 0 0 0 -4 4v7h1.5a1.5 1.5 0 0 0 1.5 -1.5v-1.5" />
                            <path d="M12 21v-4h3v4h2v-4a4 4 0 0 0 4 -4.5v-1a5.5 5.5 0 0 0 -9 -4.5l-3 2" />
                            <path d="M5 14v4h2v-4" />
                            <path d="M2.5 12a3.5 3.5 0 0 1 3.5 -3.5h.5" />
                            <circle cx="16" cy="11" r="1" fill="currentColor" />
                        </svg>
                    </div>
                    <div>
                        <h1 className="font-outfit text-2xl md:text-3xl font-black tracking-tight text-white group-hover:text-glow transition-all duration-300">
                            Surakshith Yaathra
                        </h1>
                        <p className="text-xs md:text-sm text-slate-400 font-medium tracking-wide uppercase">
                            Hazard Perception Test
                        </p>
                    </div>
                </div>

                {/* Top Right Admin Access */}
                <Link
                    href="/admin/upload"
                    className="group flex items-center gap-2 px-4 py-2 md:px-5 md:py-2.5 bg-slate-800/40 hover:bg-slate-700/80 backdrop-blur-md border border-slate-700/50 text-slate-300 hover:text-white font-medium text-sm tracking-wide rounded-full transition-all duration-300 hover:border-slate-500/50 shadow-lg focus:outline-none focus:ring-2 focus:ring-slate-500/50"
                >
                    <span className="hidden sm:inline">Administration</span>
                    <span className="sm:hidden">Admin</span>
                    <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform opacity-70 group-hover:opacity-100" />
                </Link>
            </div>

            {/* Background dynamic effects */}
            <div className="absolute top-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/40 via-transparent to-transparent pointer-events-none" />
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl pointer-events-none animate-float" />
            <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-purple-500/20 rounded-full blur-3xl pointer-events-none animate-float-delayed" />
            <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))] opacity-20 pointer-events-none" />

            <div className="z-10 text-center max-w-4xl w-full flex flex-col items-center justify-center flex-1">

                <h2 className="text-3xl md:text-5xl lg:text-6xl font-black tracking-tight mb-4 text-white drop-shadow-lg">

                </h2>

                <p className="text-xl md:text-2xl text-slate-300 mb-14 max-w-2xl mx-auto font-light leading-relaxed">
                </p>

                {/* Action Buttons */}
                <div className="flex flex-col items-center justify-center w-full max-w-sm px-4">
                    <Link
                        href="/login"
                        className="group relative flex items-center justify-center gap-3 px-8 py-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-xl tracking-wider rounded-2xl overflow-hidden shadow-[0_0_40px_-10px_rgba(37,99,235,0.5)] hover:shadow-[0_0_60px_-15px_rgba(37,99,235,0.7)] hover:-translate-y-1 transition-all duration-300 w-full before:absolute before:inset-0 before:bg-white/20 before:translate-x-[-100%] hover:before:translate-x-[100%] before:transition-transform before:duration-700 focus:outline-none focus:ring-4 focus:ring-blue-500/50"
                    >
                        <span className="relative z-10 drop-shadow-md">Begin Test</span>
                        <ArrowRight size={24} className="relative z-10 group-hover:translate-x-2 transition-transform duration-300" />
                    </Link>
                </div>
            </div>
        </div>
    );
}
