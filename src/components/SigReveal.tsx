'use client';
import { useEffect } from 'react';
/* starts the signature's pen once it is on screen */
export default function SigReveal() {
  useEffect(() => {
    const sig = document.querySelector('.u-sig');
    if (!sig) return;
    const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { io.disconnect(); setTimeout(() => sig.classList.add('in'), 300); } }, { rootMargin: '0px 0px -10% 0px' });
    io.observe(sig);
    return () => io.disconnect();
  }, []);
  return null;
}
