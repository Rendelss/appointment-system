-- Fix RLS policies for facilities
-- Run this in your Supabase SQL Editor

-- Drop existing policies
DROP POLICY IF EXISTS "Anyone can view facilities" ON public.facilities;
DROP POLICY IF EXISTS "Admins can manage facilities" ON public.facilities;

-- Create simpler policies
CREATE POLICY "Anyone can view active facilities" ON public.facilities
  FOR SELECT USING (is_active = true);

CREATE POLICY "Anyone can view all facilities" ON public.facilities
  FOR SELECT USING (true);

CREATE POLICY "Anyone can insert facilities" ON public.facilities
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can update facilities" ON public.facilities
  FOR UPDATE USING (true);

CREATE POLICY "Anyone can delete facilities" ON public.facilities
  FOR DELETE USING (true);
