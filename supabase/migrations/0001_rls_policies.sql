-- Allow public access to all tables for the demo format
-- In a real production app with Supabase Auth, these would use auth.uid() checks

-- Candidates Table
CREATE POLICY "Allow public select on candidates" ON public.candidates FOR SELECT USING (true);
CREATE POLICY "Allow public insert on candidates" ON public.candidates FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on candidates" ON public.candidates FOR UPDATE USING (true);

-- Videos Table
CREATE POLICY "Allow public select on videos" ON public.videos FOR SELECT USING (true);
CREATE POLICY "Allow public insert on videos" ON public.videos FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on videos" ON public.videos FOR UPDATE USING (true);

-- Hazard Markers Table
CREATE POLICY "Allow public select on hazard_markers" ON public.hazard_markers FOR SELECT USING (true);
CREATE POLICY "Allow public insert on hazard_markers" ON public.hazard_markers FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public delete on hazard_markers" ON public.hazard_markers FOR DELETE USING (true);

-- Test Attempts Table
CREATE POLICY "Allow public select on test_attempts" ON public.test_attempts FOR SELECT USING (true);
CREATE POLICY "Allow public insert on test_attempts" ON public.test_attempts FOR INSERT WITH CHECK (true);

-- Allow storage bucket access
CREATE POLICY "Allow public uploads to test-assets" 
ON storage.objects FOR INSERT 
WITH CHECK (bucket_id = 'test-assets');

CREATE POLICY "Allow public to read test-assets" 
ON storage.objects FOR SELECT 
USING (bucket_id = 'test-assets');
