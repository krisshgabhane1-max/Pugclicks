CREATE TABLE public.editorial_cache (key text PRIMARY KEY, value jsonb NOT NULL DEFAULT '{}'::jsonb, refreshed_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT, INSERT, UPDATE, DELETE ON public.editorial_cache TO authenticated;
GRANT ALL ON public.editorial_cache TO service_role;
ALTER TABLE public.editorial_cache ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage editorial cache" ON public.editorial_cache FOR ALL TO authenticated USING (private.has_role(auth.uid(), 'admin')) WITH CHECK (private.has_role(auth.uid(), 'admin'));