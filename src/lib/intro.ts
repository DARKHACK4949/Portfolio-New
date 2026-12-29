/* The opening on the home page. Decided before the first paint, so the page underneath is never seen first.
   Once a visit, and only for someone arriving at the front door: not on a link to a project or a section, not when coming back
   from another page of the site, not with reduced motion or data saver, not for crawlers. If it ever gets stuck, the page is let go after 8 seconds. */
export const INTRO = `try{var s=sessionStorage,l=location,c=navigator.connection||{},n=s.getItem('intro')||/[?&]project=/.test(l.search)||l.hash||document.referrer.indexOf(l.origin+'/')===0||matchMedia('(prefers-reduced-motion: reduce)').matches||c.saveData||/2g/.test(c.effectiveType||'')||/bot|crawl|spider|lighthouse/i.test(navigator.userAgent);s.setItem('intro','1');if(!n){document.documentElement.classList.add('intro-on');setTimeout(function(){var r=document.documentElement;if(r.classList.contains('intro-on')){r.classList.remove('intro-on');dispatchEvent(new Event('intro:done'))}},8000)}}catch(e){}`;
/* its photos are only fetched when it is going to play */
export const SHOOT = `if(document.documentElement.classList.contains('intro-on'))document.querySelectorAll('.op-win img').forEach(function(i){i.src=i.dataset.src})`;
/* The Playground ring opens from a flat strip as the work sheet lifts off it. On a fresh load or a refresh only: coming back from
   another page of the site finds it already open. Also decided before the first paint, since a refresh can land right on it. */
export const RING = `try{var n=(performance.getEntriesByType('navigation')[0]||{}).type;if((n==='reload'||n==='navigate'&&document.referrer.indexOf(location.origin+'/')!==0)&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('ring-on')}catch(e){}`;
