-- Create candidates table
CREATE TABLE public.candidates (
    license_number TEXT PRIMARY KEY,
    centre_code TEXT NOT NULL,
    status TEXT DEFAULT 'pending'
);

-- Create videos table
CREATE TABLE public.videos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    storage_url TEXT NOT NULL,
    title TEXT NOT NULL
);

-- Create hazard_markers table
CREATE TABLE public.hazard_markers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    video_id UUID NOT NULL REFERENCES public.videos(id) ON DELETE CASCADE,
    timestamp_seconds NUMERIC NOT NULL,
    points_value INTEGER NOT NULL
);

-- Create test_attempts table
CREATE TABLE public.test_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    candidate_id TEXT NOT NULL REFERENCES public.candidates(license_number) ON DELETE CASCADE,
    video_score INTEGER DEFAULT 0,
    mcq_score INTEGER DEFAULT 0,
    passed BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS (Row Level Security)
ALTER TABLE public.candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hazard_markers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_attempts ENABLE ROW LEVEL SECURITY;

-- Note: Specific RLS policies would be added here depending on auth setup
-- For demo purposes without proper auth mapping, you can temporarily disable RLS or add open policies 
-- if you just want to test it out (e.g. CREATE POLICY "Allow public read" on public.videos FOR SELECT USING (true);)

-- Create a Supabase Storage bucket named 'test-assets' for high-speed video delivery
INSERT INTO storage.buckets (id, name, public)
VALUES ('test-assets', 'test-assets', true)
ON CONFLICT (id) DO NOTHING;