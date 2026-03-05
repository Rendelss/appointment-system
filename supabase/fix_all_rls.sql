-- Drop ALL policies from each table (ignore errors if they don't exist)
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Anyone can view facilities" ON public.facilities;
DROP POLICY IF EXISTS "Anyone can view active facilities" ON public.facilities;
DROP POLICY IF EXISTS "Admins can manage facilities" ON public.facilities;
DROP POLICY IF EXISTS "Invitations can be viewed" ON public.facility_invitations;
DROP POLICY IF EXISTS "Admins can manage invitations" ON public.facility_invitations;
DROP POLICY IF EXISTS "Patients can view own appointments" ON public.appointments;
DROP POLICY IF EXISTS "Facility members can view facility appointments" ON public.appointments;
DROP POLICY IF EXISTS "Patients can create appointments" ON public.appointments;
DROP POLICY IF EXISTS "Facility can update appointments" ON public.appointments;
DROP POLICY IF EXISTS "Anyone can view schedules" ON public.schedules;
DROP POLICY IF EXISTS "Facility can manage schedules" ON public.schedules;
DROP POLICY IF EXISTS "Anyone can view active services" ON public.services;
DROP POLICY IF EXISTS "Facility can manage services" ON public.services;
DROP POLICY IF EXISTS "Facility members can view their facility" ON public.facility_members;
DROP POLICY IF EXISTS "Admins can manage facility members" ON public.facility_members;

-- Drop ALL policies from tables (alternative approach)
ALTER TABLE public.profiles DROP POLICY IF EXISTS profiles_select_policy CASCADE;
ALTER TABLE public.profiles DROP POLICY IF EXISTS profiles_update_policy CASCADE;
ALTER TABLE public.facilities DROP POLICY IF EXISTS facilities_select_policy CASCADE;
ALTER TABLE public.facility_invitations DROP POLICY IF EXISTS invitations_select_policy CASCADE;
ALTER TABLE public.appointments DROP POLICY IF EXISTS appointments_select_policy CASCADE;
ALTER TABLE public.schedules DROP POLICY IF EXISTS schedules_select_policy CASCADE;
ALTER TABLE public.services DROP POLICY IF EXISTS services_select_policy CASCADE;
ALTER TABLE public.facility_members DROP POLICY IF EXISTS members_select_policy CASCADE;

-- Now create new policies

-- profiles
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- facilities
CREATE POLICY "Anyone can view facilities" ON public.facilities FOR SELECT USING (true);
CREATE POLICY "Anyone can insert facilities" ON public.facilities FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update facilities" ON public.facilities FOR UPDATE USING (true);
CREATE POLICY "Anyone can delete facilities" ON public.facilities FOR DELETE USING (true);

-- facility_invitations
CREATE POLICY "Anyone can view invitations" ON public.facility_invitations FOR SELECT USING (true);
CREATE POLICY "Anyone can insert invitations" ON public.facility_invitations FOR INSERT WITH CHECK (true);

-- appointments
CREATE POLICY "Anyone can view appointments" ON public.appointments FOR SELECT USING (true);
CREATE POLICY "Anyone can insert appointments" ON public.appointments FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update appointments" ON public.appointments FOR UPDATE USING (true);

-- schedules
CREATE POLICY "Anyone can view schedules" ON public.schedules FOR SELECT USING (true);
CREATE POLICY "Anyone can manage schedules" ON public.schedules FOR ALL USING (true);

-- services
CREATE POLICY "Anyone can view services" ON public.services FOR SELECT USING (true);
CREATE POLICY "Anyone can manage services" ON public.services FOR ALL USING (true);

-- facility_members
CREATE POLICY "Anyone can view facility_members" ON public.facility_members FOR SELECT USING (true);
CREATE POLICY "Anyone can manage facility_members" ON public.facility_members FOR ALL USING (true);
