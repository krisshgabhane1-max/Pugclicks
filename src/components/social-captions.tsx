import { Button } from '@/components/ui/button';
import { Copy } from 'lucide-react';
import { toast } from 'sonner';
import type { SocialCaptions as Captions } from '@/lib/captions.functions';
export function SocialCaptions({ captions, slug }: { captions: Captions; slug: string }) {
  return <section className="mt-6 border-t border-border pt-5" aria-label="Ready-to-post captions">
    <h2 className="text-xl">Ready to share</h2>
    <div className="mt-3 grid gap-4 sm:grid-cols-3">
      {(['instagram', 'x', 'reddit'] as const).map(platform => <article key={platform} className="min-w-0 rounded-lg border border-border bg-card p-4">
        <h3 className="font-semibold capitalize">{platform === 'x' ? 'X' : platform}</h3>
        <p className="mt-2 whitespace-pre-wrap break-words text-sm text-muted-foreground">{captions[platform]}</p>
        <Button variant="outline" size="sm" className="mt-3" onClick={async () => {
          try { await navigator.clipboard.writeText(`${captions[platform]}\nhttps://pugclicks.lovable.app/article/${slug}`); toast.success('Caption and link copied'); }
          catch { toast.error('Could not copy. Select the caption and copy it manually.'); }
        }}><Copy className="mr-2 h-4 w-4" />Copy caption</Button>
      </article>)}
    </div>
  </section>;
}
