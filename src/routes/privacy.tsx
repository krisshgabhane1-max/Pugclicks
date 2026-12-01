import { createFileRoute } from "@tanstack/react-router";
import { Breadcrumbs, SiteLayout } from "@/components/site-layout";
import { CONTACT_EMAIL, RESPONSE_PROMISE } from "@/lib/site";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Pugclicks" },
      {
        name: "description",
        content:
          "How Pugclicks handles reader data, contact messages, analytics and cookies, and how to request deletion.",
      },
      { property: "og:title", content: "Privacy Policy — Pugclicks" },
      { property: "og:description", content: "Data, analytics and cookie practices at Pugclicks." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { property: "og:url", content: "/privacy" },
    ],
    links: [{ rel: "canonical", href: "/privacy" }],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <SiteLayout>
      <div className="container-page max-w-3xl pt-8">
        <Breadcrumbs items={[{ label: "Privacy policy" }]} />
        <h1 className="mt-4 text-4xl">Privacy policy</h1>
        <div className="article-prose mt-6 space-y-5">
          <p>Pugclicks publishes articles and offers reader accounts, comments and newsletter subscriptions. This page describes the information used by those services and our advertising partners.</p>
          <h2 className="text-2xl text-foreground">Accounts and reader contributions</h2>
          <p>Reading articles does not require an account. When you register, the account service stores your email and sign-in credentials. Your profile may include a username, display name, biography and photo. Signed-in readers can view profiles and follows. Comments and likes on published articles are public. Notifications are private to your account.</p>
          <h2 className="text-2xl text-foreground">Newsletter and contact</h2>
          <p>When you subscribe, we store your email, signup source and signup date. Email confirmation and newsletter delivery are not currently enabled. To stop your subscription or request deletion, email <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary">{CONTACT_EMAIL}</a>. Contact links open your email application; messages you send are received in our mailbox so we can respond.</p>
          <h2 className="text-2xl text-foreground">Visitor analytics</h2>
          <p>Lovable's analytics uses no cookies, stores nothing on your device, does not keep IP addresses and does not identify visitors. Lovable collects this data for us. <a href="https://lovable.dev/privacy" className="text-primary" target="_blank" rel="noopener noreferrer">Lovable's privacy policy</a> explains how it handles it.</p>
          <p>It records pages visited, where visitors came from, country, browser, operating system, device type, time on page, page speed, errors and clicks. Detailed data is kept for 90 days and daily summaries for a year.</p>
          <p>Where we ask first, we record clicks only after you accept. Elsewhere, we record them until you say no. If your browser sends a Global Privacy Control signal, we never record them. Your choice is saved in your browser for 6 months after you reject and 12 months after you accept.</p>
          <p>We count basic visit statistics for every visitor, whatever you choose on our cookie banner: pages visited, time on page, page speed and errors. This uses no cookies and does not identify you.</p>
          <p>Pugclicks also records page paths, referring URLs, visit dates and article view counts in its own dashboard. A browser-session storage flag prevents repeated counting of the same page during one browser session. This is separate from Lovable's analytics and does not identify individual people.</p>
          <h2 className="text-2xl text-foreground">Advertising and cookies</h2>
          <p>Google AdSense, HilltopAds and Monetag are configured on this site. Advertising partners may use cookies, device identifiers and network information to deliver ads, prevent fraud and measure performance. Google tags receive your advertising choice through Consent Mode; HilltopAds scripts initialise only when advertising is permitted. Monetag's service-worker file is available, but this site does not automatically register it or request notification permission.</p>
          <p>Changing a choice cannot delete cookies already set by a third party. You can remove them using your browser settings. Learn more in <a href="https://policies.google.com/technologies/ads" className="text-primary" target="_blank" rel="noopener noreferrer">Google's advertising policy</a>, <a href="https://hilltopads.com/privacy-policy" className="text-primary" target="_blank" rel="noopener noreferrer">HilltopAds' privacy policy</a> and <a href="https://monetag.com/privacy-policy/" className="text-primary" target="_blank" rel="noopener noreferrer">Monetag's privacy policy</a>.</p>
          <p>Our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the same version of the site. It holds no information about you and expires within 7 days. Account sign-in and saved theme preferences also use browser storage.</p>
          <h2 className="text-2xl text-foreground">Administrative AI tools</h2>
          <p>Administrators can submit articles, aggregated traffic information and suspicious-login reports to Lovable AI for topic planning, social captions or security recommendations. These inputs are processed by the configured AI service. Do not include passwords, access tokens or private reader information in a report.</p>
          <h2 className="text-2xl text-foreground">Retention and security</h2>
          <p>Account and subscription information is kept until it is deleted or no longer needed. Article contributions and aggregate view records may remain with published content. Administrator tools use restricted access; your notifications are limited to your account. No service can guarantee complete security.</p>
          <h2 className="text-2xl text-foreground">Your choices and requests</h2>
          <p>You can change cookie choices from the permanent Cookie settings link in the footer, manage your profile, and delete your own comments. For account deletion, correction, newsletter removal or other privacy requests, write to <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary">{CONTACT_EMAIL}</a>. We may need to verify that a request concerns your account. {RESPONSE_PROMISE}</p>

        </div>
      </div>
    </SiteLayout>
  );
}
