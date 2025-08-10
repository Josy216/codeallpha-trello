-- Temporarily disable RLS to test basic functionality
-- Run this in Supabase SQL Editor to test if the issue is RLS-related

ALTER TABLE public.boards DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.columns DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks DISABLE ROW LEVEL SECURITY;
