/* Set before the first paint, so the page underneath is never seen first. Whatever goes wrong, the page is let go after 8 seconds. */
const go = `document.documentElement.classList.add('intro-on');setTimeout(function(){var r=document.documentElement;if(r.classList.contains('intro-on')){r.classList.remove('intro-on','intro-lift');dispatchEvent(new Event('intro:done'))}},8000)`;
const calm = `matchMedia('(prefers-reduced-motion: reduce)').matches`;
export const INTRO = `try{if(!sessionStorage.getItem('intro')&&!${calm}){${go}}}catch(e){}`; // once a visit
export const INTRO_ALWAYS = `if(!${calm}){${go}}`; // the preview page: plays on every refresh
