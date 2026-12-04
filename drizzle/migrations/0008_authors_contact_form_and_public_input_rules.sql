CREATE TABLE public.authors (
  slug text PRIMARY KEY,
  display_name text NOT NULL CHECK (char_length(btrim(display_name)) BETWEEN 1 AND 120),
  role text NOT NULL CHECK (char_length(btrim(role)) BETWEEN 1 AND 120),
  bio text NOT NULL DEFAULT '' CHECK (char_length(bio) <= 2000),
  photo_url text,
  social_links jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(social_links) = 'object'),
  entity_type text NOT NULL DEFAULT 'Organization' CHECK (entity_type IN ('Person', 'Organization')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.authors TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.authors TO authenticated;
GRANT ALL ON public.authors TO service_role;
ALTER TABLE public.authors ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authors are public editorial profiles" ON public.authors FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins create author profiles" ON public.authors FOR INSERT TO authenticated WITH CHECK ((select private.has_role((select auth.uid()), 'admin'::app_role)));
CREATE POLICY "Admins update author profiles" ON public.authors FOR UPDATE TO authenticated USING ((select private.has_role((select auth.uid()), 'admin'::app_role))) WITH CHECK ((select private.has_role((select auth.uid()), 'admin'::app_role)));
CREATE POLICY "Admins delete author profiles" ON public.authors FOR DELETE TO authenticated USING ((select private.has_role((select auth.uid()), 'admin'::app_role)));
INSERT INTO public.authors (slug, display_name, role, bio, entity_type)
VALUES ('pugclicks-editorial-team', 'Pugclicks Editorial Team', 'Editorial team', 'A collective byline used for articles from Pugclicks. For corrections or editorial questions, contact pugclicks@gmail.com.', 'Organization');
ALTER TABLE public.articles ADD COLUMN author_slug text NOT NULL DEFAULT 'pugclicks-editorial-team' REFERENCES public.authors(slug);
CREATE INDEX articles_author_slug_idx ON public.articles (author_slug);

CREATE TABLE public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  subject text NOT NULL,
  message text NOT NULL,
  website text NOT NULL DEFAULT '',
  submitted_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT contact_messages_name_length CHECK (char_length(btrim(name)) BETWEEN 1 AND 100),
  CONSTRAINT contact_messages_email_length CHECK (char_length(email) BETWEEN 3 AND 254),
  CONSTRAINT contact_messages_email_format CHECK (email ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$'),
  CONSTRAINT contact_messages_subject_allowed CHECK (subject IN ('Pitch', 'Correction', 'Press enquiry', 'Something else')),
  CONSTRAINT contact_messages_body_length CHECK (char_length(btrim(message)) BETWEEN 10 AND 5000),
  CONSTRAINT contact_messages_honeypot_empty CHECK (btrim(website) = '')
);
GRANT INSERT ON public.contact_messages TO anon, authenticated;
GRANT SELECT, DELETE ON public.contact_messages TO authenticated;
GRANT ALL ON public.contact_messages TO service_role;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
CREATE INDEX contact_messages_submitted_at_idx ON public.contact_messages (submitted_at DESC);
CREATE POLICY "Visitors send validated contact messages" ON public.contact_messages FOR INSERT TO anon, authenticated WITH CHECK (
  char_length(btrim(name)) BETWEEN 1 AND 100
  AND char_length(email) BETWEEN 3 AND 254
  AND email ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$'
  AND subject IN ('Pitch', 'Correction', 'Press enquiry', 'Something else')
  AND char_length(btrim(message)) BETWEEN 10 AND 5000
  AND btrim(website) = ''
);
CREATE POLICY "Admins read contact messages" ON public.contact_messages FOR SELECT TO authenticated USING ((select private.has_role((select auth.uid()), 'admin'::app_role)));
CREATE POLICY "Admins delete contact messages" ON public.contact_messages FOR DELETE TO authenticated USING ((select private.has_role((select auth.uid()), 'admin'::app_role)));

ALTER TABLE public.newsletter_subscribers ADD COLUMN website text NOT NULL DEFAULT '';
ALTER TABLE public.newsletter_subscribers ADD CONSTRAINT newsletter_subscribers_honeypot_empty CHECK (btrim(website) = '');
DROP POLICY "Anyone can subscribe" ON public.newsletter_subscribers;
CREATE POLICY "Anyone can subscribe with a valid email" ON public.newsletter_subscribers FOR INSERT TO anon, authenticated WITH CHECK (
  char_length(email) BETWEEN 3 AND 254
  AND email ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$'
  AND btrim(website) = ''
);

DROP POLICY "Anyone can record a view" ON public.article_views;
CREATE POLICY "Record views of published articles" ON public.article_views FOR INSERT TO anon, authenticated WITH CHECK (
  EXISTS (SELECT 1 FROM public.articles AS a WHERE a.id = article_views.article_id AND a.status = 'published')
);
DROP POLICY "Anyone can record a visit" ON public.site_visits;
CREATE POLICY "Record valid public page visits" ON public.site_visits FOR INSERT TO anon, authenticated WITH CHECK (
  char_length(path) BETWEEN 1 AND 2048
  AND left(path, 1) = '/'
  AND path NOT LIKE '/admin%'
  AND path NOT LIKE '/auth%'
  AND (referrer IS NULL OR char_length(referrer) <= 4096)
);