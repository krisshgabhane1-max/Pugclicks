import { Link } from "@tanstack/react-router";
import { ArrowRight, Search } from "lucide-react";
import { SiteLayout } from "@/components/site-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CATEGORIES } from "@/lib/site";

export function NotFoundPage() {
  return (
    <SiteLayout>
      <section className="container-page max-w-3xl py-16 sm:py-24">
        <p className="kicker">404 · Page not found</p>
        <h1 className="mt-3 text-4xl leading-tight sm:text-5xl">Let’s find another story.</h1>
        <p className="mt-3 max-w-xl text-muted-foreground">
          That page isn’t here. Search Pugclicks or browse a topic below.
        </p>

        <form action="/search" method="get" role="search" className="mt-7 flex max-w-xl gap-2">
          <Input name="q" placeholder="Search articles" aria-label="Search articles" className="h-11 bg-card" />
          <Button type="submit" size="icon" className="h-11 w-11 shrink-0" aria-label="Search">
            <Search className="h-4 w-4" />
          </Button>
        </form>

        <div className="mt-10 flex flex-wrap gap-2">
          {CATEGORIES.map((category) => (
            <Link
              key={category.slug}
              to="/category/$slug"
              params={{ slug: category.slug }}
              className="rounded-full border border-border bg-card px-3 py-2 text-sm font-medium hover:border-primary"
            >
              {category.name}
            </Link>
          ))}
        </div>

        <Button asChild variant="secondary" className="mt-10">
          <Link to="/tools">
            Explore free tools <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </section>
    </SiteLayout>
  );
}