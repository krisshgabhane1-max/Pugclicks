import { useEffect, useRef, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { needsAnswer, onConsentChange, readChoice, saveChoices, canTrack } from '@/lib/consent';

export function openCookieSettings() { window.dispatchEvent(new Event('open-cookie-settings')); }

export function CookieConsent() {
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [advertising, setAdvertising] = useState(false);
  const [gpc, setGpc] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const sync = () => {
      setAnalytics(readChoice('analytics') === 'granted');
      setAdvertising(readChoice('advertising') === 'granted');
      setGpc(Boolean(Reflect.get(navigator, 'globalPrivacyControl')));
    };
    sync();
    needsAnswer(['analytics', 'advertising']).then(setOpen);
    const show = () => { sync(); setSettings(true); setOpen(true); };
    window.addEventListener('open-cookie-settings', show);
    const off = onConsentChange(sync);
    return () => { off(); window.removeEventListener('open-cookie-settings', show); };
  }, []);
  useEffect(() => { if (open) panel.current?.focus(); }, [open]);
  function save(a: boolean, b: boolean) {
    saveChoices({ analytics: a ? 'granted' : 'denied', advertising: b ? 'granted' : 'denied' });
    setOpen(false); setSettings(false);
  }
  if (!open) return null;
  return <div ref={panel} tabIndex={-1} role="region" aria-label="Cookie choices" className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-lg border border-border bg-card p-4 shadow-lg">
    <h2 className="text-lg">Your privacy choices</h2>
    <p className="mt-1 text-sm text-muted-foreground">We count visits without identifying you. If you accept, we also measure clicks. Advertising partners use cookies to show and measure ads. <Link to="/privacy" className="underline">Privacy policy</Link></p>
    {settings && <div className="my-3 space-y-3 text-sm">
      <div className="flex justify-between"><span>Necessary</span><span className="text-muted-foreground">Always on</span></div>
      {gpc && <p className="text-muted-foreground">Your browser's privacy signal applies. Optional tracking stays off.</p>}
      <label className="flex items-center justify-between gap-3">Analytics, provided by Lovable<Switch checked={analytics} onCheckedChange={setAnalytics} disabled={gpc} aria-label="Analytics permission" /></label>
      <label className="flex items-center justify-between gap-3">Advertising, provided by AdSense, HilltopAds and Monetag<Switch checked={advertising} onCheckedChange={setAdvertising} disabled={gpc} aria-label="Advertising permission" /></label>
      <Button className="w-full" onClick={() => save(analytics, advertising)}>Save choices</Button>
    </div>}
    <div className="mt-3 grid grid-cols-2 gap-2"><Button variant="outline" onClick={() => save(true, true)}>Accept all</Button><Button variant="outline" onClick={() => save(false, false)}>Reject all</Button></div>
    <Button variant="ghost" className="mt-1 w-full" onClick={() => setSettings(!settings)}>Cookie settings</Button>
  </div>;
}

// Non-Google networks do not read Consent Mode, so load only after permission.
const NETWORK_SCRIPTS = [
  'https://idealistic-revenue.com/br3jVC0aP.3qpwvDb_mcVTJiZzDw0P3tN/Dlg/zUOlDAkG3/LsTOc/0POEDnM/5/M/DXEc',
  'https://idealistic-revenue.com/bl3.VT0wPd3YprvYb/mYVBJEZWD/0q3/NcDLgR2dNyDZAD5NL/T_cj0hO/DzY_0lM/TSMh',
];
export function ConsentedAdNetworks() {
  useEffect(() => {
    const load = async () => {
      if (!(await canTrack('advertising'))) return;
      for (const src of NETWORK_SCRIPTS) {
        if ([...document.scripts].some(s => s.src === src)) continue;
        const script = document.createElement('script'); script.src = src; script.defer = true; document.head.appendChild(script);
      }
    };
    void load();
    return onConsentChange(() => { void load(); });
  }, []);
  return null;
}
