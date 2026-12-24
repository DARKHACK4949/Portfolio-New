'use client';
/* Pahad, a made-up Indian money app that the Playground pieces live in. This is the phone it runs on and the few
   parts every screen shares. Everything inside is measured in --u, one point on a 390 wide phone. On a real phone
   there is no point drawing a phone, so the app simply fills the stage. */
import type { ReactNode } from 'react';

export const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');

export function Mock({ bg, tone, children }: { bg: string; tone: 'night' | 'day'; children: ReactNode }) {
  return (
    <div className="mk" data-tone={tone}>
      <span className="mk-bg" style={{ backgroundImage: `url(/media/play/bg-${bg}.webp)` }} />
      <div className="mk-phone">
        <span className="mk-side" /><span className="mk-edge" />
        <div className="mk-screen">
          <div className="mk-bar" aria-hidden="true"><b>9:41</b><i /><span>
            <svg viewBox="0 0 18 12"><path fill="currentColor" d="M1.2 8h1.6c.4 0 .7.3.7.7v2.1c0 .4-.3.7-.7.7H1.2a.7.7 0 0 1-.7-.7V8.700c0-.4.3-.7.7-.7Zm4.600-2.300h1.600c.4 0 .7.3.7.7v4.400c0 .4-.3.7-.7.7H5.800a.7.7 0 0 1-.7-.7V6.400c0-.4.3-.7.7-.7Zm4.600-2.500h1.600c.4 0 .7.3.7.7v6.900c0 .4-.3.7-.7.7h-1.600a.7.7 0 0 1-.7-.7V3.900c0-.4.3-.7.7-.7ZM15 .5h1.600c.4 0 .7.3.7.7v9.600c0 .4-.3.7-.7.7H15a.7.7 0 0 1-.7-.7V1.200c0-.4.3-.7.7-.7Z" /></svg>
            <svg viewBox="0 0 27 12" style={{ width: 'calc(var(--u)*27)' }}><rect x=".5" y=".5" width="22" height="11" rx="3.400" fill="none" stroke="currentColor" opacity=".4" /><rect x="2" y="2" width="16" height="8" rx="2" fill="currentColor" /><path d="M24 4v4c.8-.300 1.400-1.100 1.400-2S24.800 4.300 24 4Z" fill="currentColor" opacity=".5" /></svg></span></div>
          {children}
        </div>
      </div>
    </div>
  );
}
