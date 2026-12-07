import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { formatDate } from "@/lib/site";

export const Route = createFileRoute("/admin/contact")({
  head: () => ({ meta: [{ title: "Pugclicks" }, { name: "robots", content: "noindex, nofollow, noarchive" }] }),
  component: ContactInbox,
});

function ContactInbox() {
  const { user, isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const { data: messages = [], isLoading, error } = useQuery({
    queryKey: ["admin", "contact-messages"],
    enabled: Boolean(user && isAdmin),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("contact_messages")
        .select("id, name, email, subject, message, submitted_at")
        .order("submitted_at", { ascending: false })
        .limit(500);
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });
  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("contact_messages").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Message removed");
      void queryClient.invalidateQueries({ queryKey: ["admin", "contact-messages"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <section className="mt-8">
      <h2 className="text-2xl">Contact messages</h2>
      <p className="mt-1 text-sm text-muted-foreground">Messages submitted on the contact page are saved here; they are not emailed automatically.</p>
      {isLoading && <p className="mt-4 text-sm text-muted-foreground">Loading messages…</p>}
      {error && <p role="alert" className="mt-4 text-sm text-destructive">Could not load messages.</p>}
      {!isLoading && messages.length === 0 && <p className="mt-4 text-sm text-muted-foreground">No contact messages yet.</p>}
      <div className="mt-4 grid gap-3">
        {messages.map((message) => (
          <article key={message.id} className="rounded-lg border border-border bg-card p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-semibold">{message.subject}</h3>
                <p className="mt-1 text-sm">{message.name} · <a className="text-primary underline" href={`mailto:${message.email}`}>{message.email}</a></p>
                <p className="mt-1 text-xs text-muted-foreground">{formatDate(message.submitted_at)}</p>
              </div>
              <Button variant="ghost" size="sm" className="text-destructive" onClick={() => remove.mutate(message.id)} disabled={remove.isPending}>Delete</Button>
            </div>
            <p className="mt-4 whitespace-pre-wrap break-words text-sm text-muted-foreground">{message.message}</p>
          </article>
        ))}
      </div>
    </section>
  );
}