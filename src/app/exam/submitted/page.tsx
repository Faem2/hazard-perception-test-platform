'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useExamStore } from '@/store/examStore';
import { CheckCircle, ShieldAlert, LogOut } from 'lucide-react';
import Link from 'next/link';

export default function ExamSubmittedPage() {
    const router = useRouter();
    const resetExam = useExamStore(state => state.resetExam);
    const candidateId = useExamStore(state => state.candidateId);
    const violations = useExamStore(state => state.securityViolations);

    useEffect(() => {
        // Prevent back navigation
        window.history.pushState(null, '', window.location.href);
        const handlePopState = () => {
            window.history.pushState(null, '', window.location.href);
        };
        window.addEventListener('popstate', handlePopState);

        if (!candidateId) {
            router.replace('/login');
        }

        return () => window.removeEventListener('popstate', handlePopState);
    }, [candidateId, router]);

    const handleLogout = () => {
        localStorage.removeItem('candidate_id');
        localStorage.removeItem('candidate_status');
        resetExam();
        router.replace('/login');
    };

    if (!candidateId) return null;

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center overflow-hidden relative">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom,_var(--tw-gradient-stops))] from-blue-50/50 via-slate-50 to-slate-50 pointer-events-none" />

            <div className="z-10 w-full max-w-2xl bg-white border border-slate-200 rounded-3xl p-12 shadow-xl shadow-slate-200/50">
                <div className="w-24 h-24 bg-blue-50 border-2 border-blue-100 rounded-full flex items-center justify-center mx-auto mb-8 shadow-md">
                    <CheckCircle size={48} className="text-blue-600" />
                </div>

                <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-4">Test Submitted Successfully</h1>
                <p className="text-xl text-slate-600 mb-8">
                    Your hazard perception and multiple-choice responses have been saved securely.
                </p>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 mb-10 text-left">
                    <h2 className="text-lg font-semibold text-slate-900 mb-2">What happens next?</h2>
                    <ul className="space-y-3 text-slate-700">
                        <li className="flex gap-3">
                            <span className="text-blue-600 font-bold">•</span>
                            Your final score and pass/fail status have been logged to the administration portal.
                        </li>
                        <li className="flex gap-3">
                            <span className="text-blue-600 font-bold">•</span>
                            The test centre staff will process your results shortly.
                        </li>
                        {violations > 0 && (
                            <li className="flex gap-3 text-amber-600 font-medium">
                                <ShieldAlert size={20} className="shrink-0" />
                                Note: {violations} security violation(s) were recorded during your session.
                            </li>
                        )}
                    </ul>
                </div>

                <button
                    onClick={handleLogout}
                    className="inline-flex items-center gap-2 px-8 py-3 bg-white text-slate-700 font-semibold rounded-xl hover:bg-slate-50 transition-colors border border-slate-200 shadow-sm"
                >
                    <LogOut size={18} />
                    Return to Candidate Portal Login
                </button>
            </div>
        </div>
    );
}
