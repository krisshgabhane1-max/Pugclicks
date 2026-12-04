import { createFileRoute } from "@tanstack/react-router";
import { NotFoundPage } from "@/components/not-found-page";

export const Route = createFileRoute("/not-found")({
  head: () => ({
    meta: [
      { title: "Page not found — Pugclicks" },
      { name: "description", content: "Search Pugclicks or browse a topic to find another story." },
      { property: "og:title", content: "Page not found — Pugclicks" },
      { property: "og:description", content: "Search Pugclicks or browse a topic to find another story." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: NotFoundPage,
});