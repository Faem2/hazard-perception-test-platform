'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Maximize, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { useExamStore } from '@/store/examStore';
import { createClient } from '@/lib/supabase/client';

export default function ExamStartPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [starting, setStarting] = useState(false);

    const setCandidateId = useExamStore(state => state.setCandidateId);
    const setVideos = useExamStore(state => state.setVideos);
    const resetExam = useExamStore(state => state.resetExam);
    const supabase = createClient();

    useEffect(() => {
        async function initExam() {
            resetExam();
            const id = localStorage.getItem('candidate_id');
            const status = localStorage.getItem('candidate_status');

            if (!id || status === 'completed') {
                router.push('/login');
                return;
            }

            setCandidateId(id);

            // Fetch 15 random videos
            const { data: videosData, error: dbError } = await supabase
                .from('videos')
                .select('id, storage_url, title');

            if (dbError || !videosData || videosData.length === 0) {
                setError('Failed to load exam data. Please contact administration.');
                setLoading(false);
                return;
            }

            // Shuffle and pick up to 15
            const shuffled = [...videosData].sort(() => 0.5 - Math.random());
            const selectedVideos = shuffled.slice(0, 15);

            setVideos(selectedVideos.map(v => ({ id: v.id, url: v.storage_url, title: v.title })));
            setLoading(false);
        }

        initExam();
    }, [router, setCandidateId, setVideos, resetExam, supabase]);

    const handleStart = async () => {
        setStarting(true);
        try {
            // Request Fullscreen
            if (document.documentElement.requestFullscreen) {
                await document.documentElement.requestFullscreen();
            }

            // Optionally lock keyboard if supported
            if ('keyboard' in navigator && navigator.keyboard && (navigator.keyboard as any).lock) {
                try {
                    await (navigator.keyboard as any).lock(['Escape']);
                } catch (e) {
                    console.log('Keyboard lock fully not supported, ignoring.');
                }
            }

            // Small delay to ensure fullscreen is active before navigation
            setTimeout(() => {
                router.replace('/exam/video');
            }, 1000);

        } catch (err) {
            setError('Fullscreen is required to start the exam. Ensure your browser allows it.');
            setStarting(false);
        }
    };

    if (loading) {
        return <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-800 font-medium">Preparing your examination...</div>;
    }

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col items-center justify-center p-8 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-blue-50/50 via-slate-50 to-slate-50 pointer-events-none" />

            <div className="z-10 max-w-3xl bg-white border border-slate-200 rounded-3xl p-12 shadow-xl shadow-slate-200/50">
                <div className="w-20 h-20 bg-blue-50 text-blue-600 border border-blue-100 rounded-full flex items-center justify-center mx-auto mb-8 shadow-md">
                    <ShieldAlert size={36} />
                </div>

                <h1 className="text-4xl font-extrabold tracking-tight mb-6 text-slate-900">Security Check</h1>

                <div className="text-left space-y-4 text-slate-700 mb-10 bg-slate-50 p-6 rounded-2xl border border-slate-200">
                    <p className="flex items-start gap-3">
                        <CheckCircle2 className="text-blue-600 mt-1 shrink-0" size={20} />
                        <span>The test contains <strong>15 Hazard Perception Videos</strong> followed by 5 Multiple Choice Questions.</span>
                    </p>
                    <p className="flex items-start gap-3">
                        <CheckCircle2 className="text-blue-600 mt-1 shrink-0" size={20} />
                        <span>Click the screen as soon as you see a developing hazard. The faster you respond, the higher your score (1-5 points per hazard).</span>
                    </p>
                    <p className="flex items-start gap-3 text-red-700">
                        <ShieldAlert className="text-red-600 mt-1 shrink-0" size={20} />
                        <span><strong>STRICT SECURITY ENFORCED:</strong> This test requires fullscreen. Leaving the window, switching tabs, or exiting fullscreen will result in a recorded security violation.</span>
                    </p>
                </div>

                {error && (
                    <p className="text-red-800 mb-6 bg-red-50 p-4 rounded-xl border border-red-200">{error}</p>
                )}

                <button
                    onClick={handleStart}
                    disabled={starting}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-12 py-5 bg-blue-600 text-white text-xl font-bold rounded-xl hover:bg-blue-700 hover:scale-105 transition-all shadow-lg shadow-blue-600/20 disabled:opacity-50 disabled:scale-100"
                >
                    {starting ? (
                        <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                        <>
                            <Maximize size={24} />
                            <span>Enter Fullscreen & Start Test</span>
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}
