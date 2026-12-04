import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

const SITE = "https://pugclicks.lovable.app";

export const Route = createFileRoute("/llms-full.txt")({
  server: {
    handlers: {
      GET: async () => {
        const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
        const url = process.env["SUPABASE_URL"];
        if (!key || !url) return new Response("Article index is temporarily unavailable.", { status: 503 });
        const client = createClient<Database>(url, key, {
          auth: { persistSession: false },
          global: {
            fetch: (input, init) => {
              const headers = new Headers(init?.headers);
              if (headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
              headers.set("apikey", key);
              return fetch(input, { ...init, headers });
            },
          },
        });

        const rows: { slug: string; title: string; category: string; excerpt: string }[] = [];
        for (let from = 0; ; from += 1000) {
          const { data, error } = await client
            .from("articles")
            .select("slug, title, category, excerpt")
            .eq("status", "published")
            .order("published_at", { ascending: false })
            .range(from, from + 999);
          if (error) return new Response("Article index is temporarily unavailable.", { status: 503 });
          rows.push(...(data ?? []));
          if (!data || data.length < 1000) break;
        }

        const entries = rows.map((article) =>
          `## ${article.title}\n\n- URL: ${SITE}/article/${encodeURIComponent(article.slug)}\n- Category: ${article.category}\n- Summary: ${article.excerpt.replace(/\s+/g, " ").trim()}\n`,
        );
        return new Response(
          `# Pugclicks — published articles\n\n> Public article index generated from published stories.\n\n${entries.join("\n")}`,
          { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } },
        );
      },
    },
  },
});