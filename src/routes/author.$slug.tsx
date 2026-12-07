import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArticleCard } from "@/components/article-card";
import { Breadcrumbs, SiteLayout } from "@/components/site-layout";
import { getAuthorProfileBySlug, listPublishedArticles } from "@/lib/articles.functions";

const BASE = "https://pugclicks.lovable.app";

export const Route = createFileRoute("/author/$slug")({
  loader: async ({ params }) => {
    const author = await getAuthorProfileBySlug({ data: { slug: params.slug } });
    if (!author) throw notFound();
    const articles = await listPublishedArticles({ data: { authorSlug: params.slug, limit: 500 } });
    return { author, articles };
  },
  head: ({ params, loaderData }) => {
    const author = loaderData?.author;
    const title = author ? `${author.display_name} — Articles | Pugclicks` : "Author — Pugclicks";
    const description = author?.bio || "Articles published by the Pugclicks editorial team.";
    const profileUrl = `${BASE}/author/${params.slug}`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "profile" },
        { property: "og:url", content: profileUrl },
        { name: "twitter:card", content: "summary" },
      ],
      links: [{ rel: "canonical", href: profileUrl }],
      scripts: author
        ? [
            {
              type: "application/ld+json",
              children: JSON.stringify({
                "@context": "https://schema.org",
                "@type": author.entity_type,
                "@id": `${profileUrl}#author`,
                name: author.display_name,
                description: author.bio,
                jobTitle: author.entity_type === "Person" ? author.role : undefined,
                url: profileUrl,
                ...(author.photo_url ? { image: author.photo_url } : {}),
                ...(Object.values(author.social_links).length > 0 ? { sameAs: Object.values(author.social_links) } : {}),
              }),
            },
          ]
        : [],
    };
  },
  errorComponent: () => (
    <SiteLayout>
      <div className="container-page py-16 text-center">
        <h1 className="text-3xl">Author profile unavailable</h1>
        <p className="mt-2 text-muted-foreground">Please try again later.</p>
      </div>
    </SiteLayout>
  ),
  notFoundComponent: () => (
    <SiteLayout>
      <div className="container-page py-16 text-center">
        <h1 className="text-3xl">Author profile not found</h1>
        <Link to="/" className="mt-4 inline-block text-primary">Back to Pugclicks</Link>
      </div>
    </SiteLayout>
  ),
  component: AuthorPage,
});

function AuthorPage() {
  const { author, articles } = Route.useLoaderData();
  const links = Object.entries(author.social_links);
  return (
    <SiteLayout>
      <div className="container-page pt-8">
        <Breadcrumbs items={[{ label: author.display_name }]} />
        <section className="mx-auto mt-6 flex max-w-3xl flex-col gap-5 border-b border-border pb-8 sm:flex-row sm:items-start">
          {author.photo_url ? (
            <img src={author.photo_url} alt={author.display_name} className="h-24 w-24 rounded-full object-contain" />
          ) : (
            <div aria-hidden className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-secondary text-2xl font-bold text-primary">
              {author.display_name.slice(0, 1).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <p className="kicker">{author.role}</p>
            <h1 className="mt-1 text-3xl sm:text-4xl">{author.display_name}</h1>
            {author.bio && <p className="mt-3 whitespace-pre-wrap text-muted-foreground">{author.bio}</p>}
            {links.length > 0 && (
              <nav aria-label="Author links" className="mt-4 flex flex-wrap gap-3 text-sm">
                {links.map(([label, url]) => (
                  <a key={label} href={url} target="_blank" rel="noopener noreferrer" className="font-medium text-primary underline">
                    {label}
                  </a>
                ))}
              </nav>
            )}
          </div>
        </section>
        <section className="mx-auto max-w-5xl py-10" aria-labelledby="author-articles">
          <h2 id="author-articles" className="text-2xl">Published articles ({articles.length})</h2>
          {articles.length > 0 ? (
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {articles.map((article) => <ArticleCard key={article.id} article={article} />)}
            </div>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">No published articles are linked to this profile yet.</p>
          )}
        </section>
      </div>
    </SiteLayout>
  );
}