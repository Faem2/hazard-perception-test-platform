import { create } from 'zustand';

interface VideoQuestion {
    id: string;
    url: string;
    title: string;
}

interface ExamState {
    candidateId: string | null;
    videos: VideoQuestion[];
    currentVideoIndex: number;
    videoScore: number;
    mcqScore: number;
    securityViolations: number;

    setCandidateId: (id: string) => void;
    setVideos: (videos: VideoQuestion[]) => void;
    nextVideo: () => void;
    addVideoScore: (points: number) => void;
    addMcqScore: (points: number) => void;
    logViolation: () => void;
    resetExam: () => void;
}

export const useExamStore = create<ExamState>((set) => ({
    candidateId: null,
    videos: [],
    currentVideoIndex: 0,
    videoScore: 0,
    mcqScore: 0,
    securityViolations: 0,

    setCandidateId: (id) => set({ candidateId: id }),
    setVideos: (videos) => set({ videos }),
    nextVideo: () => set((state) => ({ currentVideoIndex: state.currentVideoIndex + 1 })),
    addVideoScore: (points) => set((state) => ({ videoScore: state.videoScore + points })),
    addMcqScore: (points) => set((state) => ({ mcqScore: state.mcqScore + points })),
    logViolation: () => set((state) => ({ securityViolations: state.securityViolations + 1 })),
    resetExam: () => set({
        videos: [],
        currentVideoIndex: 0,
        videoScore: 0,
        mcqScore: 0,
        securityViolations: 0
    })
}));
