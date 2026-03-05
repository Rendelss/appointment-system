-- Just fix appointments table (remove all policies first)
ALTER TABLE public.appointments DROP POLICY IF EXISTS "Anyone can update appointments";
ALTER TABLE public.appointments DROP POLICY IF EXISTS "Patients can view own appointments";
ALTER TABLE public.appointments DROP POLICY IF EXISTS "Facility members can view facility appointments";
ALTER TABLE public.appointments DROP POLICY IF EXISTS "Patients can create appointments";

-- Create simple policy
CREATE POLICY "Anyone can manage appointments" ON public.appointments FOR ALL USING (true);

-- Also fix facilities
ALTER TABLE public.facilities DROP POLICY IF EXISTS "Anyone can view facilities";
ALTER TABLE public.facilities DROP POLICY IF EXISTS "Admins can manage facilities";

CREATE POLICY "Anyone can manage facilities" ON public.facilities FOR ALL USING (true);
