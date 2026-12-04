import { createFileRoute } from "@tanstack/react-router";
import { PrivacyPage } from "@/routes/privacy";

export const Route = createFileRoute("/privacy-policy")({
  head: () => ({
    meta: [
      { title: "Privacy policy — Pugclicks" },
      { name: "description", content: "How Pugclicks handles account, newsletter, analytics and advertising data." },
      { property: "og:title", content: "Privacy policy — Pugclicks" },
      { property: "og:description", content: "How Pugclicks handles account, newsletter, analytics and advertising data." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://pugclicks.lovable.app/privacy-policy" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://pugclicks.lovable.app/privacy-policy" }],
  }),
  component: PrivacyPage,
});