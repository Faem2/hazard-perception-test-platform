'use client';

import { useState, useEffect, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useParams, useRouter } from 'next/navigation';
import { Play, Pause, AlertTriangle, Save, Trash2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

type VideoData = {
    id: string;
    storage_url: string;
    title: string;
};

type HazardMarker = {
    id?: string;
    timestamp_seconds: number;
    points_value: number;
};

export default function AdminMarkPage() {
    const params = useParams();
    const router = useRouter();
    const videoId = params.id as string;
    const supabase = createClient();

    const videoRef = useRef<HTMLVideoElement>(null);

    const [video, setVideo] = useState<VideoData | null>(null);
    const [markers, setMarkers] = useState<HazardMarker[]>([]);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [loading, setLoading] = useState(true);

    const [newMarkerPoints, setNewMarkerPoints] = useState<number>(5);

    useEffect(() => {
        async function loadData() {
            if (!videoId) return;

            const { data: videoData, error: videoError } = await supabase
                .from('videos')
                .select('*')
                .eq('id', videoId)
                .single();

            if (videoError || !videoData) {
                console.error('Video not found', videoError);
                router.push('/admin/upload');
                return;
            }

            setVideo(videoData);

            const { data: markerData } = await supabase
                .from('hazard_markers')
                .select('*')
                .eq('video_id', videoId)
                .order('timestamp_seconds', { ascending: true });

            if (markerData) {
                setMarkers(markerData);
            }

            setLoading(false);
        }
        loadData();
    }, [videoId, router, supabase]);

    const togglePlay = () => {
        if (videoRef.current) {
            if (isPlaying) {
                videoRef.current.pause();
            } else {
                videoRef.current.play();
            }
            setIsPlaying(!isPlaying);
        }
    };

    const handleTimeUpdate = () => {
        if (videoRef.current) {
            setCurrentTime(videoRef.current.currentTime);
        }
    };

    const addMarker = async () => {
        if (videoRef.current) {
            const time = videoRef.current.currentTime;
            // Pause video when marking
            videoRef.current.pause();
            setIsPlaying(false);

            const { data, error } = await supabase
                .from('hazard_markers')
                .insert([{
                    video_id: videoId,
                    timestamp_seconds: time,
                    points_value: newMarkerPoints
                }])
                .select()
                .single();

            if (!error && data) {
                setMarkers(prev => [...prev, data].sort((a, b) => a.timestamp_seconds - b.timestamp_seconds));
            }
        }
    };

    const deleteMarker = async (id: string) => {
        const { error } = await supabase
            .from('hazard_markers')
            .delete()
            .eq('id', id);

        if (!error) {
            setMarkers(prev => prev.filter(m => m.id !== id));
        }
    };

    if (loading) {
        return <div className="text-center py-20 text-neutral-400 animate-pulse">Loading video data...</div>;
    }

    return (
        <div className="max-w-6xl mx-auto space-y-8 mt-8">
            <div className="flex items-center gap-4">
                <Link href="/admin/upload" className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-500 hover:text-slate-900 border border-transparent hover:border-slate-200">
                    <ArrowLeft size={20} />
                </Link>
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 mb-1">Marking: {video?.title}</h1>
                    <p className="text-slate-600 font-medium">Play the video and click 'Mark Hazard' at the exact moment the hazard is visible.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Video Player Section */}
                <div className="lg:col-span-2 space-y-4">
                    <div className="relative aspect-video bg-slate-950 rounded-2xl overflow-hidden border border-slate-300 shadow-xl">
                        {video && (
                            <video
                                ref={videoRef}
                                src={video.storage_url}
                                className="w-full h-full object-contain"
                                onTimeUpdate={handleTimeUpdate}
                                onClick={togglePlay}
                                onPlay={() => setIsPlaying(true)}
                                onPause={() => setIsPlaying(false)}
                            />
                        )}

                        {/* Overlay UI */}
                        <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-slate-900/80 to-transparent flex items-center justify-between">
                            <button
                                onClick={togglePlay}
                                className="w-12 h-12 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-full flex items-center justify-center text-white transition-all shadow-sm focus:outline-none"
                            >
                                {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-1" />}
                            </button>
                            <div className="text-white font-mono font-medium bg-slate-900/60 px-3 py-1 rounded-md backdrop-blur-sm border border-slate-700">
                                {currentTime.toFixed(2)}s
                            </div>
                        </div>

                        {/* Visual Markers Timeline Overlay */}
                        <div className="absolute top-0 inset-x-0 h-1.5 bg-slate-800">
                            {videoRef.current?.duration && markers.map((m, i) => (
                                <div
                                    key={i}
                                    className="absolute top-0 bottom-0 w-1.5 bg-red-500 rounded-full shadow-[0_0_10px_rgba(239,68,68,0.8)]"
                                    style={{ left: `${(m.timestamp_seconds / videoRef.current!.duration) * 100}%` }}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-lg shadow-slate-200/50">
                        <div className="flex-1">
                            <label className="block text-sm font-bold text-slate-700 mb-3">Points for this marker</label>
                            <div className="flex gap-2">
                                {[1, 2, 3, 4, 5].map(pts => (
                                    <button
                                        key={pts}
                                        onClick={() => setNewMarkerPoints(pts)}
                                        className={`flex-1 py-2.5 rounded-xl font-bold transition-all ${newMarkerPoints === pts ? 'bg-red-500 text-white shadow-md shadow-red-500/20' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200 hover:border-slate-300'}`}
                                    >
                                        {pts}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <button
                            onClick={addMarker}
                            className="flex-shrink-0 flex flex-col items-center justify-center gap-2 h-24 px-8 bg-red-600 hover:bg-red-700 text-white font-extrabold rounded-2xl transition-all shadow-xl shadow-red-600/20 active:scale-95 border-2 border-red-500"
                        >
                            <AlertTriangle size={24} className="animate-pulse" />
                            <span className="tracking-wide">MARK HAZARD</span>
                        </button>
                    </div>
                </div>

                {/* Sidebar - Markers List */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col shadow-xl shadow-slate-200/50 max-h-[calc(100vh-200px)]">
                    <h2 className="text-xl font-extrabold text-slate-900 mb-6 flex items-center gap-2">
                        <Save size={20} className="text-blue-600" />
                        Saved Markers
                        <span className="ml-auto text-sm font-bold bg-blue-50 text-blue-700 px-3 py-1 rounded-full border border-blue-100">
                            {markers.length}
                        </span>
                    </h2>

                    <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-slate-300">
                        {markers.length === 0 ? (
                            <div className="text-center py-12 text-slate-500 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50 font-medium">
                                No markers added yet. <br /> Play the video and mark hazards.
                            </div>
                        ) : (
                            markers.map((marker) => (
                                <div key={marker.id} className="group bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-between hover:border-blue-300 hover:shadow-md transition-all">
                                    <div className="flex items-center gap-4">
                                        <button
                                            onClick={() => {
                                                if (videoRef.current) {
                                                    videoRef.current.currentTime = marker.timestamp_seconds;
                                                }
                                            }}
                                            className="font-mono text-sm text-slate-700 hover:text-blue-700 bg-white border border-slate-200 px-2 py-1 rounded shadow-sm transition-colors"
                                        >
                                            {marker.timestamp_seconds.toFixed(2)}s
                                        </button>
                                        <span className="text-sm font-bold text-emerald-600 flex items-center gap-1">
                                            {marker.points_value} pts
                                        </span>
                                    </div>
                                    <button
                                        onClick={() => deleteMarker(marker.id!)}
                                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
}
