DROP POLICY "Likes are publicly viewable" ON public.article_likes;
CREATE POLICY "Signed-in readers view likes" ON public.article_likes FOR SELECT TO authenticated USING (true);
REVOKE SELECT ON public.article_likes FROM anon;
GRANT SELECT ON public.article_likes TO authenticated;

DROP POLICY "Comments are publicly viewable" ON public.comments;
CREATE POLICY "Signed-in readers view comments" ON public.comments FOR SELECT TO authenticated USING (true);
REVOKE SELECT ON public.comments FROM anon;
GRANT SELECT ON public.comments TO authenticated;

DROP POLICY "View counts are publicly readable" ON public.article_views;
REVOKE SELECT, INSERT ON public.article_views FROM anon, authenticated;
GRANT SELECT ON public.article_views TO authenticated;

DROP POLICY "Record views of published articles" ON public.article_views;
DROP POLICY "Record valid public page visits" ON public.site_visits;
REVOKE INSERT ON public.site_visits FROM anon, authenticated;

DROP POLICY "Anyone can subscribe with a valid email" ON public.newsletter_subscribers;
CREATE POLICY "Signed-in readers subscribe with a valid email" ON public.newsletter_subscribers FOR INSERT TO authenticated WITH CHECK (
  char_length(email) BETWEEN 3 AND 254
  AND email ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$'
  AND btrim(website) = ''
);
REVOKE INSERT ON public.newsletter_subscribers FROM anon;
GRANT INSERT ON public.newsletter_subscribers TO authenticated;

DROP POLICY "Site content is public" ON public.site_content;
CREATE POLICY "Signed-in readers can read site content" ON public.site_content FOR SELECT TO authenticated USING (true);
REVOKE SELECT ON public.site_content FROM anon;
GRANT SELECT ON public.site_content TO authenticated;