import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Sparkles } from "lucide-react";
import type { Article } from "@/lib/articles.functions";
import { articleCategories } from "@/lib/articles.functions";
import { categoryName, plainText, readingTime, timeAgo } from "@/lib/site";

function usableImageSource(src: string | null | undefined): src is string {
  if (!src || /^(?:url:|upload\b|placeholder\b)/i.test(src.trim()) || /<\/?[a-z][^>]*>/i.test(src)) return false;
  try {
    const url = new URL(src);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function ArticleMedia({
  alt,
  src,
  className = "h-40",
  full = false,
}: {
  alt: string;
  src?: string | null;
  className?: string;
  full?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (usableImageSource(src) && !failed) {
    if (full) {
      // Article page: show the whole photo, never cropped, at its natural shape.
      return (
        <img
          src={src}
          alt={alt}
          fetchPriority="high"
          onError={() => setFailed(true)}
          className="mx-auto block h-auto max-h-[80vh] w-full object-contain"
        />
      );
    }
    // Cards preserve the entire uploaded photo, including unusual aspect ratios.
    return (
      <div className={`relative ${className} overflow-hidden bg-muted`}>
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-contain"
        />
      </div>
    );
  }
  return (
    <div
      role="img"
      aria-label={alt}
      className={`flex ${className} items-center justify-center bg-accent text-accent-foreground`}
    >
      <Sparkles className="h-7 w-7" aria-hidden />
    </div>
  );
}

export function ArticleCard({ article, featured = false }: { article: Article; featured?: boolean }) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-card)] transition-shadow hover:shadow-[var(--shadow-glow)]">
      <Link to="/article/$slug" params={{ slug: article.slug }} className="block">
        <ArticleMedia
          alt={article.image_alt || article.title}
          src={article.cover_image}
          className="aspect-video w-full"
        />
        <div className="p-5">
          <span className="kicker">{articleCategories(article).map(categoryName).join(" · ")}</span>
          <h3
            className={`mt-2 leading-snug group-hover:text-primary ${featured ? "text-xl sm:text-2xl" : "text-lg"}`}
          >
            {article.title}
          </h3>
          <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{plainText(article.excerpt)}</p>
          <p className="mt-3 text-xs text-muted-foreground">
            {readingTime(article.body)} · {timeAgo(article.published_at)}
          </p>
        </div>
      </Link>
    </article>
  );
}
