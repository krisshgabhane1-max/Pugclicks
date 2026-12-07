import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

type AuthorDraft = {
  slug: string;
  display_name: string;
  role: string;
  bio: string;
  photo_url: string;
  entity_type: "Person" | "Organization";
  website: string;
  instagram: string;
  x: string;
  linkedin: string;
  reddit: string;
};

const EMPTY: AuthorDraft = {
  slug: "",
  display_name: "",
  role: "",
  bio: "",
  photo_url: "",
  entity_type: "Person",
  website: "",
  instagram: "",
  x: "",
  linkedin: "",
  reddit: "",
};

const profileSchema = z.object({
  slug: z.string().trim().min(1).max(80).regex(/^[a-z0-9-]+$/),
  display_name: z.string().trim().min(1).max(120),
  role: z.string().trim().min(1).max(120),
  bio: z.string().max(2000),
  photo_url: z.string().trim().url().startsWith("https://").or(z.literal("")),
  entity_type: z.enum(["Person", "Organization"]),
  website: z.string().trim().url().startsWith("https://").or(z.literal("")),
  instagram: z.string().trim().url().startsWith("https://").or(z.literal("")),
  x: z.string().trim().url().startsWith("https://").or(z.literal("")),
  linkedin: z.string().trim().url().startsWith("https://").or(z.literal("")),
  reddit: z.string().trim().url().startsWith("https://").or(z.literal("")),
});

export const Route = createFileRoute("/admin/authors")({
  head: () => ({ meta: [{ title: "Pugclicks" }, { name: "robots", content: "noindex, nofollow, noarchive" }] }),
  component: AdminAuthors,
});

function AdminAuthors() {
  const { user, isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const [form, setForm] = useState<AuthorDraft>({ ...EMPTY });
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const { data: authors = [], isLoading } = useQuery({
    queryKey: ["admin", "authors"],
    enabled: Boolean(user && isAdmin),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("authors")
        .select("slug, display_name, role, bio, photo_url, social_links, entity_type")
        .order("display_name");
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });

  const save = useMutation({
    mutationFn: async () => {
      const parsed = profileSchema.safeParse(form);
      if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Check the profile fields.");
      const value = parsed.data;
      const social_links = Object.fromEntries(
        (["website", "instagram", "x", "linkedin", "reddit"] as const)
          .filter((key) => value[key])
          .map((key) => [key, value[key]]),
      );
      const payload = {
        slug: value.slug,
        display_name: value.display_name,
        role: value.role,
        bio: value.bio,
        photo_url: value.photo_url || null,
        entity_type: value.entity_type,
        social_links,
      };
      const result = editingSlug
        ? await supabase.from("authors").update(payload).eq("slug", editingSlug)
        : await supabase.from("authors").insert(payload);
      if (result.error) throw new Error(result.error.message);
    },
    onSuccess: () => {
      toast.success("Author profile saved");
      setForm({ ...EMPTY });
      setEditingSlug(null);
      void queryClient.invalidateQueries({ queryKey: ["admin", "authors"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  function edit(author: (typeof authors)[number]) {
    const links = author.social_links && typeof author.social_links === "object" && !Array.isArray(author.social_links)
      ? author.social_links
      : {};
    const getLink = (key: string) => {
      const value = Reflect.get(links, key);
      return typeof value === "string" ? value : "";
    };
    setEditingSlug(author.slug);
    setForm({
      slug: author.slug,
      display_name: author.display_name,
      role: author.role,
      bio: author.bio,
      photo_url: author.photo_url ?? "",
      entity_type: author.entity_type,
      website: getLink("website"),
      instagram: getLink("instagram"),
      x: getLink("x"),
      linkedin: getLink("linkedin"),
      reddit: getLink("reddit"),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const textField = (key: keyof AuthorDraft, label: string, multiline = false) => (
    <div className="grid gap-2">
      <Label htmlFor={`author-${key}`}>{label}</Label>
      {multiline ? (
        <Textarea id={`author-${key}`} rows={4} value={form[key]} onChange={(e) => setForm((v) => ({ ...v, [key]: e.target.value }))} />
      ) : (
        <Input id={`author-${key}`} value={form[key]} onChange={(e) => setForm((v) => ({ ...v, [key]: e.target.value }))} className="bg-secondary" />
      )}
    </div>
  );

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <section className="rounded-lg border border-border bg-card p-5">
        <h2 className="text-xl">{editingSlug ? "Edit author profile" : "New author profile"}</h2>
        <p className="mt-1 text-sm text-muted-foreground">Use real names, biographies and social links only. The existing group byline is an organization, not a fictional person.</p>
        <div className="mt-5 grid gap-4">
          {textField("slug", "Profile URL slug")}
          {textField("display_name", "Name")}
          {textField("role", "Role")}
          <div className="grid gap-2">
            <Label htmlFor="author-entity-type">Profile type</Label>
            <select id="author-entity-type" value={form.entity_type} onChange={(e) => setForm((v) => ({ ...v, entity_type: e.target.value === "Person" ? "Person" : "Organization" }))} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
              <option value="Person">Person</option>
              <option value="Organization">Organization</option>
            </select>
          </div>
          {textField("bio", "Bio", true)}
          {textField("photo_url", "Photo URL (https://)")}
          <details className="rounded-md border border-border p-3">
            <summary className="cursor-pointer text-sm font-medium">Social and website links</summary>
            <div className="mt-4 grid gap-3">
              {textField("website", "Website")}
              {textField("instagram", "Instagram")}
              {textField("x", "X")}
              {textField("linkedin", "LinkedIn")}
              {textField("reddit", "Reddit")}
            </div>
          </details>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => save.mutate()} disabled={save.isPending}>{save.isPending ? "Saving…" : "Save profile"}</Button>
            {editingSlug && <Button variant="ghost" onClick={() => { setEditingSlug(null); setForm({ ...EMPTY }); }}>Cancel</Button>}
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-xl">Author profiles</h2>
        {isLoading ? <p className="mt-4 text-sm text-muted-foreground">Loading profiles…</p> : (
          <div className="mt-4 grid gap-3">
            {authors.map((author) => (
              <article key={author.slug} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-4">
                <div className="min-w-0">
                  <p className="font-semibold">{author.display_name}</p>
                  <p className="text-sm text-muted-foreground">{author.role} · /author/{author.slug}</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => edit(author)}>Edit</Button>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}