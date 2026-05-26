'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { UploadCloud, CheckCircle, AlertCircle, FileVideo, Plus, Trash2, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function AdminUploadPage() {
    const [file, setFile] = useState<File | null>(null);
    const [title, setTitle] = useState('');
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [videos, setVideos] = useState<any[]>([]);
    const [loadingVideos, setLoadingVideos] = useState(true);
    const supabase = createClient();
    const router = useRouter();

    useEffect(() => {
        fetchVideos();
    }, []);

    const fetchVideos = async () => {
        setLoadingVideos(true);
        const { data, error } = await supabase.from('videos').select('*');
        if (data) {
            // Sort manually in memory if we want, assuming id increments or just show as is
            setVideos(data.reverse()); // just reverse so newest might be first if id is sequential
        } else {
            console.error("Error fetching videos:", error);
        }
        setLoadingVideos(false);
    };

    const handleDelete = async (id: string, storageUrl: string) => {
        if (!confirm('Are you sure you want to delete this video? It will be removed from future tests.')) return;
        
        try {
            const { error: dbError } = await supabase.from('videos').delete().eq('id', id);
            if (dbError) throw dbError;

            try {
                if (storageUrl) {
                    const urlParts = storageUrl.split('/');
                    const fileName = urlParts[urlParts.length - 1];
                    await supabase.storage.from('test-assets').remove([`videos/${fileName}`]);
                }
            } catch (e) {
                console.error("Failed to delete from storage", e);
            }

            setVideos(vids => vids.filter(v => v.id !== id));
            setSuccess("Video deleted successfully.");
            setTimeout(() => setSuccess(null), 3000);
        } catch (err: any) {
            console.error("Failed to delete video", err);
            setError(err.message || "Failed to delete video.");
            setTimeout(() => setError(null), 3000);
        }
    };

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file || !title) {
            setError('Please provide a title and select a video file.');
            return;
        }

        setUploading(true);
        setError(null);
        setSuccess(null);

        try {
            // 1. Upload to Storage
            const fileExt = file.name.split('.').pop();
            const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
            const filePath = `videos/${fileName}`;

            const { error: uploadError, data } = await supabase.storage
                .from('test-assets')
                .upload(filePath, file, { upsert: false });

            if (uploadError) throw uploadError;

            // 2. Get Public URL
            const { data: { publicUrl } } = supabase.storage
                .from('test-assets')
                .getPublicUrl(filePath);

            // 3. Save to Database
            const { data: dbData, error: dbError } = await supabase
                .from('videos')
                .insert([{ title, storage_url: publicUrl }])
                .select()
                .single();

            if (dbError) throw dbError;

            setSuccess(`Successfully uploaded ${title}!`);
            setFile(null);
            setTitle('');

            // Navigate to marking page
            router.push(`/admin/mark/${dbData.id}`);

        } catch (err: any) {
            console.error(err);
            setError(err.message || 'An error occurred during upload.');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto mt-12">
            <div className="mb-8">
                <h1 className="text-3xl font-extrabold tracking-tight mb-2 text-slate-900">Upload Hazard Video</h1>
                <p className="text-slate-600">Upload a new video for the hazard perception test and prepare it for marking.</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-xl shadow-slate-200/50">
                <form onSubmit={handleUpload} className="space-y-6">

                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Video Title</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all font-medium placeholder:text-slate-400"
                            placeholder="e.g., Highway Merge Scenario 1"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Video File</label>
                        <div className="relative border-2 border-dashed border-slate-300 hover:border-blue-400 rounded-xl p-8 transition-colors flex flex-col items-center justify-center cursor-pointer bg-slate-50/50 hover:bg-slate-50 group">
                            <input
                                type="file"
                                accept="video/mp4,video/webm"
                                onChange={(e) => setFile(e.target.files?.[0] || null)}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            />

                            {file ? (
                                <div className="flex flex-col items-center text-center">
                                    <div className="w-12 h-12 bg-blue-50/80 text-blue-600 border border-blue-100 rounded-full flex items-center justify-center mb-4">
                                        <FileVideo size={24} />
                                    </div>
                                    <p className="text-slate-800 font-semibold mb-1">{file.name}</p>
                                    <p className="text-xs text-slate-500 font-medium">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center text-center">
                                    <div className="w-12 h-12 bg-slate-100 text-slate-400 group-hover:text-blue-600 group-hover:bg-blue-50 rounded-full flex items-center justify-center mb-4 transition-all">
                                        <UploadCloud size={24} />
                                    </div>
                                    <p className="text-slate-700 font-semibold mb-1">Click or drag and drop</p>
                                    <p className="text-xs text-slate-500 font-medium">MP4 or WebM up to 50MB</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {error && (
                        <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
                            <AlertCircle className="text-red-600 shrink-0 mt-0.5" size={18} />
                            <p className="text-sm font-medium text-red-800">{error}</p>
                        </div>
                    )}

                    {success && (
                        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start gap-3">
                            <CheckCircle className="text-emerald-600 shrink-0 mt-0.5" size={18} />
                            <p className="text-sm font-medium text-emerald-800">{success}</p>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={uploading}
                        className={`w-full flex items-center justify-center gap-2 py-3 px-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all focus:outline-none focus:ring-4 focus:ring-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-600/20 group`}
                    >
                        {uploading ? (
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <>
                                <Plus size={18} className="transition-transform group-hover:scale-110" />
                                <span>Upload & Prepare Marking</span>
                            </>
                        )}
                    </button>

                </form>
            </div>

            {/* Videos List Section */}
            <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-xl shadow-slate-200/50 mt-8">
                <div className="mb-6">
                    <h2 className="text-2xl font-bold tracking-tight text-slate-900">Uploaded Videos</h2>
                    <p className="text-slate-600">Manage all your uploaded hazard videos.</p>
                </div>

                {loadingVideos ? (
                    <div className="flex items-center justify-center p-8 text-slate-500">
                        <Loader2 className="animate-spin mr-2" size={24} />
                        Loading videos...
                    </div>
                ) : videos.length === 0 ? (
                    <div className="text-center p-8 text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                        No videos uploaded yet.
                    </div>
                ) : (
                    <div className="space-y-4">
                        {videos.map(video => (
                            <div key={video.id} className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl hover:bg-slate-100 transition-colors">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center shrink-0">
                                        <FileVideo size={20} />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-slate-900">{video.title}</h3>
                                        <a href={`/admin/mark/${video.id}`} className="text-xs text-blue-600 hover:underline mt-1 inline-block">Edit Marks</a>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleDelete(video.id, video.storage_url)}
                                    className="p-2 text-red-500 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors flex shrink-0"
                                    title="Delete Video"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
