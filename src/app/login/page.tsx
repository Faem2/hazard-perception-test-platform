'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export default function LoginPage() {
    const [license, setLicense] = useState('');
    const [centreCode, setCentreCode] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const supabase = createClient();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!license || !centreCode) {
            setError('Please fill in all fields.');
            return;
        }

        setLoading(true);
        setError('');

        // Check candidate credentials against the database
        const { data: candidate, error: dbError } = await supabase
            .from('candidates')
            .select('*')
            .eq('license_number', license)
            .eq('centre_code', centreCode)
            .single();

        if (dbError || !candidate) {
            setError('Invalid Driver License Number or Centre Code.');
            setLoading(false);
            return;
        }

        if (candidate.status === 'completed') {
            setError('You have already completed this test.');
            setLoading(false);
            return;
        }

        // For simplicity in this demo, we store candidate id in localStorage
        // In a production environment with RLS, we would mint a custom JWT or use Next.js session cookies
        localStorage.setItem('candidate_id', candidate.license_number);
        localStorage.setItem('candidate_status', candidate.status);

        router.push('/exam/start');
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 relative overflow-hidden">
            {/* Background gradients */}
            <div className="absolute top-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-50/50 via-slate-50 to-slate-50 pointer-events-none" />

            <div className="z-10 w-full max-w-md">

                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-white border border-slate-200 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-slate-200/50">
                        <ShieldCheck size={32} className="text-blue-600" />
                    </div>
                    <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-2">Candidate Login</h1>
                    <p className="text-slate-600">Please authenticate to start Surakshith Yaathra.</p>
                </div>

                <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-xl shadow-slate-200/50">
                    <form onSubmit={handleLogin} className="space-y-6">

                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">Driver License Number</label>
                            <input
                                type="text"
                                value={license}
                                onChange={(e) => setLicense(e.target.value.toUpperCase())}
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all font-mono tracking-widest placeholder:text-slate-400 uppercase"
                                placeholder="DL-XXXX-XXXX"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">Test Centre Code</label>
                            <input
                                type="text"
                                value={centreCode}
                                onChange={(e) => setCentreCode(e.target.value.toUpperCase())}
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all font-mono tracking-widest placeholder:text-slate-400 uppercase"
                                placeholder="TC-XXXX"
                            />
                        </div>

                        {error && (
                            <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
                                <AlertCircle className="text-red-600 shrink-0 mt-0.5" size={18} />
                                <p className="text-sm text-red-800">{error}</p>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-2 py-4 px-4 bg-blue-600 text-white font-semibold text-lg rounded-xl hover:bg-blue-700 transition-all focus:outline-none focus:ring-4 focus:ring-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed group shadow-lg shadow-blue-600/20"
                        >
                            {loading ? (
                                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>
                                    <span>Authenticate</span>
                                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>

                    </form>
                </div>

                <div className="mt-8 text-center text-sm text-slate-500">
                    <p>By logging in, you agree to the examination terms and conditions.</p>
                    <p className="mt-1">Any attempt to bypass security will void the test.</p>
                </div>

            </div>
        </div>
    );
}
