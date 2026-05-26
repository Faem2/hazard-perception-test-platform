'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useExamStore } from '@/store/examStore';
import { createClient } from '@/lib/supabase/client';
import { CheckCircle2, ChevronRight, AlertCircle } from 'lucide-react';

const QUESTIONS = [
    {
        id: 1,
        text: "When driving in heavy rain, what gap should you leave from the vehicle in front?",
        options: ["2 seconds", "3 seconds", "4 seconds", "5 seconds"],
        answer: "4 seconds"
    },
    {
        id: 2,
        text: "You are approaching a zebra crossing. Pedestrians are waiting. What should you do?",
        options: ["Wave them across", "Sound your horn", "Slow down and prepare to stop", "Continue at the same speed"],
        answer: "Slow down and prepare to stop"
    },
    {
        id: 3,
        text: "What does a solid double white line in the center of the road mean?",
        options: ["You may cross to overtake", "You must not cross or straddle it", "It separates traffic moving in the same direction", "Parking is allowed on both sides"],
        answer: "You must not cross or straddle it"
    },
    {
        id: 4,
        text: "When are you allowed to use hazard warning lights?",
        options: ["When parked on double yellow lines", "To thank a driver for giving way", "When your vehicle has broken down and is obstructing traffic", "When driving slowly in fog"],
        answer: "When your vehicle has broken down and is obstructing traffic"
    },
    {
        id: 5,
        text: "What should you do before making a U-turn?",
        options: ["Give an arm signal", "Look over your shoulder for a final check", "Select a higher gear", "Sound your horn"],
        answer: "Look over your shoulder for a final check"
    }
];

export default function MCQPage() {
    const router = useRouter();
    const supabase = createClient();

    const candidateId = useExamStore(state => state.candidateId);
    const videos = useExamStore(state => state.videos);
    const videoScore = useExamStore(state => state.videoScore);
    const addMcqScore = useExamStore(state => state.addMcqScore);

    const [currentIdx, setCurrentIdx] = useState(0);
    const [selectedOpt, setSelectedOpt] = useState<string | null>(null);
    const [score, setScore] = useState(0);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        // Prevent back navigation
        window.history.pushState(null, '', window.location.href);
        const handlePopState = () => {
            window.history.pushState(null, '', window.location.href);
        };
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

    const handleNext = async () => {
        if (!selectedOpt) return;

        let newScore = score;
        if (selectedOpt === QUESTIONS[currentIdx].answer) {
            newScore += 1;
            setScore(newScore);
        }

        if (currentIdx < QUESTIONS.length - 1) {
            setCurrentIdx(currentIdx + 1);
            setSelectedOpt(null);
        } else {
            // Finished all 5 questions
            addMcqScore(newScore);
            await submitTest(newScore);
        }
    };

    const submitTest = async (finalMcq: number) => {
        setSubmitting(true);
        try {
            if (!candidateId) throw new Error("No candidate session found.");

            const isVideoPass = videoScore >= (videos.length * 3); // Minimum 3 points per video shown
            const isMcqPass = finalMcq >= 3;
            const passed = isVideoPass && isMcqPass;

            const { error: dbError } = await supabase
                .from('test_attempts')
                .insert([{
                    candidate_id: candidateId,
                    video_score: videoScore,
                    mcq_score: finalMcq,
                    passed: passed
                }]);

            if (dbError) throw dbError;

            // Update candidate status
            await supabase
                .from('candidates')
                .update({ status: 'completed' })
                .eq('license_number', candidateId);

            // Disable fullscreen
            if (document.fullscreenElement) {
                document.exitFullscreen().catch(console.error);
            }

            router.replace('/exam/submitted');

        } catch (err: any) {
            setError(err.message || 'Failed to submit test.');
            setSubmitting(false);
        }
    };

    const q = QUESTIONS[currentIdx];

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 font-sans text-slate-900">
            <div className="w-full max-w-3xl bg-white border border-slate-200 rounded-3xl p-8 shadow-xl shadow-slate-200/50 relative">

                {/* Progress Bar */}
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-slate-100 rounded-t-3xl overflow-hidden">
                    <div
                        className="h-full bg-blue-600 transition-all duration-500 ease-out"
                        style={{ width: `${((currentIdx + 1) / QUESTIONS.length) * 100}%` }}
                    />
                </div>

                <div className="mb-10 mt-4">
                    <p className="text-blue-600 font-bold uppercase tracking-wider text-sm mb-4">Multiple Choice Section</p>
                    <h2 className="text-3xl font-extrabold leading-tight text-slate-900">Question {currentIdx + 1} of {QUESTIONS.length}</h2>
                    <p className="text-xl text-slate-700 mt-4">{q.text}</p>
                </div>

                <div className="space-y-4">
                    {q.options.map((opt, i) => (
                        <button
                            key={i}
                            onClick={() => setSelectedOpt(opt)}
                            className={`w-full text-left p-5 rounded-2xl border-2 transition-all duration-200 flex items-center justify-between group ${selectedOpt === opt
                                ? 'border-blue-600 bg-blue-50'
                                : 'border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300'
                                }`}
                        >
                            <span className="text-lg font-medium text-slate-800">{opt}</span>
                            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${selectedOpt === opt ? 'border-blue-600 bg-blue-600' : 'border-slate-300'
                                }`}>
                                {selectedOpt === opt && <CheckCircle2 size={16} className="text-white" />}
                            </div>
                        </button>
                    ))}
                </div>

                {error && (
                    <div className="mt-8 bg-red-50 border border-red-200 p-4 rounded-xl flex items-center gap-3 text-red-700">
                        <AlertCircle className="shrink-0" size={20} />
                        <p className="font-medium">{error}</p>
                    </div>
                )}

                <div className="mt-12 flex justify-end">
                    <button
                        onClick={handleNext}
                        disabled={!selectedOpt || submitting}
                        className="flex items-center gap-2 px-8 py-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-600/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none hover:scale-105"
                    >
                        {submitting ? (
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <>
                                <span>{currentIdx === QUESTIONS.length - 1 ? 'Submit Test' : 'Next Question'}</span>
                                <ChevronRight size={20} />
                            </>
                        )}
                    </button>
                </div>

            </div>
        </div>
    );
}
