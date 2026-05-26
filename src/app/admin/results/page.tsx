'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { CheckCircle2, XCircle, Search } from 'lucide-react';

type TestAttempt = {
    id: string;
    candidate_id: string;
    video_score: number;
    mcq_score: number;
    passed: boolean;
    created_at: string;
};

export default function AdminResultsPage() {
    const [results, setResults] = useState<TestAttempt[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const supabase = createClient();

    useEffect(() => {
        async function loadResults() {
            const { data, error } = await supabase
                .from('test_attempts')
                .select('*')
                .order('created_at', { ascending: false });

            if (!error && data) {
                setResults(data);
            }
            setLoading(false);
        }
        loadResults();
    }, [supabase]);

    const filteredResults = results.filter(r => r.candidate_id.toLowerCase().includes(searchTerm.toLowerCase()));

    return (
        <div className="max-w-6xl mx-auto mt-8">
            <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Test Results</h1>
                    <p className="text-neutral-400">Review candidate scores and pass/fail statuses.</p>
                </div>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" size={20} />
                    <input
                        type="text"
                        placeholder="Search license..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="pl-10 pr-4 py-2 bg-neutral-900 border border-neutral-800 rounded-xl text-white focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all w-full sm:w-64"
                    />
                </div>
            </div>

            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden shadow-2xl">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-neutral-950/50 border-b border-neutral-800 text-sm font-medium text-neutral-400 uppercase tracking-wider">
                                <th className="px-6 py-4">Candidate License</th>
                                <th className="px-6 py-4 text-center">Video Score</th>
                                <th className="px-6 py-4 text-center">MCQ Score</th>
                                <th className="px-6 py-4 text-center">Status</th>
                                <th className="px-6 py-4 text-right">Date Completed</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-800">
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-neutral-500 animate-pulse">
                                        Loading results...
                                    </td>
                                </tr>
                            ) : filteredResults.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-neutral-500">
                                        No matching results found.
                                    </td>
                                </tr>
                            ) : (
                                filteredResults.map((result) => (
                                    <tr key={result.id} className="hover:bg-neutral-800/50 transition-colors">
                                        <td className="px-6 py-4 font-mono font-medium text-white">{result.candidate_id}</td>
                                        <td className="px-6 py-4 text-center">
                                            <span className="bg-neutral-800 text-neutral-300 px-3 py-1 rounded-full text-sm">
                                                {result.video_score}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className="bg-neutral-800 text-neutral-300 px-3 py-1 rounded-full text-sm">
                                                {result.mcq_score}/5
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            {result.passed ? (
                                                <div className="inline-flex items-center gap-1.5 text-emerald-500 bg-emerald-500/10 px-3 py-1 rounded-full text-sm font-bold">
                                                    <CheckCircle2 size={16} /> PASS
                                                </div>
                                            ) : (
                                                <div className="inline-flex items-center gap-1.5 text-red-500 bg-red-500/10 px-3 py-1 rounded-full text-sm font-bold">
                                                    <XCircle size={16} /> FAIL
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-right text-neutral-400 text-sm">
                                            {new Date(result.created_at).toLocaleString()}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
