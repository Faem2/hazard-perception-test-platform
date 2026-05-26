'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useExamStore } from '@/store/examStore';
import { ShieldAlert, Flag } from 'lucide-react';

interface Marker {
    id: string;
    timestamp_seconds: number;
    points_value: number;
}

export default function ExamVideoPage() {
    const router = useRouter();
    const supabase = createClient();

    const candidateId = useExamStore(state => state.candidateId);
    const videos = useExamStore(state => state.videos);
    const currentVideoIndex = useExamStore(state => state.currentVideoIndex);
    const nextVideo = useExamStore(state => state.nextVideo);
    const addVideoScore = useExamStore(state => state.addVideoScore);
    const logViolation = useExamStore(state => state.logViolation);

    const videoRef = useRef<HTMLVideoElement>(null);
    const [currentMarkers, setCurrentMarkers] = useState<Marker[]>([]);
    const [scoredMarkers, setScoredMarkers] = useState<Set<string>>(new Set());
    const [clickEffect, setClickEffect] = useState<{ x: number, y: number } | null>(null);
    const [loading, setLoading] = useState(true);
    const [showStatus, setShowStatus] = useState<'playing' | 'ended'>('playing');
    const [clicks, setClicks] = useState<number[]>([]);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);

    const video = videos[currentVideoIndex];

    const formatTime = (seconds: number) => {
        if (!seconds || isNaN(seconds)) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    useEffect(() => {
        if (!candidateId || videos.length === 0) {
            router.push('/login');
            return;
        }

        // Prevent back navigation
        window.history.pushState(null, '', window.location.href);
        const handlePopState = () => {
            window.history.pushState(null, '', window.location.href);
        };
        window.addEventListener('popstate', handlePopState);

        // Security Listeners
        const handleBlur = () => {
            console.warn('Security Violation: Window lost focus');
            logViolation();
            // Optional: Add a flash or warning UI overlay
        };

        const handleFullscreenChange = () => {
            if (!document.fullscreenElement) {
                console.warn('Security Violation: Exited fullscreen');
                logViolation();
            }
        };

        window.addEventListener('blur', handleBlur);
        document.addEventListener('fullscreenchange', handleFullscreenChange);

        return () => {
            window.removeEventListener('popstate', handlePopState);
            window.removeEventListener('blur', handleBlur);
            document.removeEventListener('fullscreenchange', handleFullscreenChange);
        };
    }, [candidateId, videos, router, logViolation]);

    useEffect(() => {
        async function fetchMarkers() {
            if (!video) return;
            setLoading(true);
            setShowStatus('playing');
            setScoredMarkers(new Set());
            setClicks([]);
            setCurrentTime(0);
            setDuration(0);

            const { data } = await supabase
                .from('hazard_markers')
                .select('*')
                .eq('video_id', video.id);

            if (data) setCurrentMarkers(data);

            setLoading(false);
        }
        fetchMarkers();
    }, [video, supabase]);

    const handleVideoClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (showStatus !== 'playing') return;
        if (clicks.length >= 3) return;

        // Visual effect
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        setClickEffect({ x, y });
        setTimeout(() => setClickEffect(null), 500);

        if (!videoRef.current) return;
        const clickTime = videoRef.current.currentTime;

        setClicks(prev => [...prev, clickTime]);

        // Scoring logic: Is this click within a 5-second window of any un-scored marker?
        // Window: [marker - 1s, marker + 3s]
        let maxPoints = 0;
        let scoredMarkerId = null;

        for (const marker of currentMarkers) {
            if (scoredMarkers.has(marker.id)) continue;

            const windowStart = marker.timestamp_seconds - 1;
            const windowEnd = marker.timestamp_seconds + 3;

            if (clickTime >= windowStart && clickTime <= windowEnd) {
                if (marker.points_value > maxPoints) {
                    maxPoints = marker.points_value;
                    scoredMarkerId = marker.id;
                }
            }
        }

        if (scoredMarkerId) {
            addVideoScore(maxPoints);
            setScoredMarkers(prev => {
                const newSet = new Set(prev);
                newSet.add(scoredMarkerId as string);
                return newSet;
            });
            // In a real DVSA test, you don't get feedback. We keep it silent.
        }
    };

    const handleVideoEnded = () => {
        setShowStatus('ended');
        setTimeout(() => {
            if (currentVideoIndex < videos.length - 1) {
                nextVideo();
            } else {
                router.replace('/exam/mcq');
            }
        }, 2000); // Wait 2s before switching
    };

    if (!video) return null;

    return (
        <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4 relative font-sans select-none overflow-hidden">

            <div className="absolute top-6 left-6 z-20 flex flex-col gap-3">
                <div className="bg-white/90 backdrop-blur-md px-5 py-2.5 rounded-2xl text-slate-800 border border-slate-200/50 font-bold shadow-lg shadow-black/5 flex items-center gap-3">
                    <span className="bg-blue-100 text-blue-700 px-2.5 py-1 rounded-lg text-sm">
                        {currentVideoIndex + 1} / {videos.length}
                    </span>
                    <span>Current Scenario</span>
                </div>

                <div className={`backdrop-blur-md px-5 py-2.5 rounded-2xl border font-bold shadow-lg flex items-center gap-3 transition-colors ${clicks.length >= 3 ? 'bg-red-50/90 border-red-200 text-red-700 shadow-red-500/10' : 'bg-white/90 border-slate-200/50 text-slate-700 shadow-black/5'}`}>
                    <Flag size={18} className={clicks.length >= 3 ? 'text-red-500' : 'text-slate-400'} />
                    <span>Flags: {clicks.length} / 3</span>
                    {clicks.length >= 3 && <span className="text-xs ml-1 font-medium bg-red-100 px-2 py-0.5 rounded-md">Max Reached</span>}
                </div>
            </div>

            <div className="w-full max-w-7xl aspect-video bg-black relative border-[6px] border-slate-800 rounded-3xl overflow-hidden shadow-2xl">

                {/* The actual video player */}
                <video
                    key={video.id}
                    ref={videoRef}
                    src={video.url}
                    className={`w-full h-full object-cover transition-opacity duration-300 ${loading ? 'opacity-0' : 'opacity-100'}`}
                    onEnded={handleVideoEnded}
                    onError={(e) => {
                        console.error('Failed to load video:', e);
                        // Skip this broken video automatically
                        if (currentVideoIndex < videos.length - 1) {
                            nextVideo();
                        } else {
                            router.replace('/exam/mcq');
                        }
                    }}
                    onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
                    onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                    onLoadedData={(e) => e.currentTarget.play().catch(console.error)}
                    disablePictureInPicture
                    controlsList="nodownload nofullscreen noremoteplayback"
                    playsInline
                />

                {/* Click Overlay */}
                <div
                    className="absolute inset-0 cursor-crosshair z-10"
                    onClick={handleVideoClick}
                    onContextMenu={e => e.preventDefault()}
                >
                    {clickEffect && (
                        <div
                            className="absolute w-20 h-20 border-4 border-red-500 rounded-full animate-ping pointer-events-none"
                            style={{
                                left: clickEffect.x - 40,
                                top: clickEffect.y - 40,
                                animationDuration: '0.4s'
                            }}
                        />
                    )}
                </div>

                {loading && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900 z-20">
                        <div className="w-14 h-14 border-4 border-slate-700 border-t-blue-500 rounded-full animate-spin mb-4" />
                        <p className="text-slate-400 font-medium tracking-wide animate-pulse">Loading Video...</p>
                    </div>
                )}

                {showStatus === 'ended' && (
                    <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-md z-20 flex flex-col items-center justify-center">
                        <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mb-6">
                            <ShieldAlert size={32} className="text-blue-500" />
                        </div>
                        <h2 className="text-3xl font-bold tracking-tight text-white animate-pulse">Scenario Complete</h2>
                        <p className="text-slate-400 mt-2">Loading next scenario...</p>
                    </div>
                )}

                {/* Video Controls / Progress Bar Overlay */}
                <div className="absolute bottom-0 left-0 right-0 pt-16 pb-4 px-6 bg-gradient-to-t from-black/90 via-black/40 to-transparent z-10 flex flex-col justify-end pointer-events-none">
                    <div className="flex justify-between items-end mb-2 px-1">
                        <div className="text-white/90 font-medium drop-shadow-md text-sm">
                            Hazard Perception Timeline
                        </div>
                        <div className="text-white/90 font-mono text-sm tracking-widest drop-shadow-md">
                            {formatTime(currentTime)} / {formatTime(duration)}
                        </div>
                    </div>

                    {/* Progress Bar Track */}
                    <div className="h-2.5 bg-white/20 rounded-full relative overflow-visible backdrop-blur-sm border border-white/10">
                        {/* Progress Fill */}
                        <div
                            className="absolute left-0 top-0 bottom-0 bg-blue-500 rounded-full transition-all duration-100"
                            style={{ width: duration > 0 ? `${(currentTime / duration) * 100}%` : '0%' }}
                        >
                            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-[0_0_10px_rgba(59,130,246,0.8)] opacity-0" />
                        </div>

                        {/* Click Flags */}
                        {duration > 0 && clicks.map((clickTime, i) => (
                            <div
                                key={i}
                                className="absolute top-1/2 -translate-y-full -translate-x-1/2 flex flex-col items-center drop-shadow-lg"
                                style={{ left: `${(clickTime / duration) * 100}%` }}
                            >
                                <Flag size={16} className="text-red-500 fill-red-500" />
                                <div className="w-0.5 h-3 bg-red-500 rounded-b-full shadow-sm" />
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="mt-8 text-slate-600 flex items-center gap-2 max-w-2xl text-center bg-white border border-slate-200 px-6 py-3 rounded-xl shadow-sm">
                <ShieldAlert size={18} className="text-blue-500 shrink-0" />
                <p className="text-sm font-medium">Click anywhere on the video as soon as you identify a developing hazard. Do not rely on keyboard shortcuts.</p>
            </div>
        </div>
    );
}
