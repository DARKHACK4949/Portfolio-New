'use client';
import { useEffect } from 'react';
import { startLenis } from '@/lib/motion';
/* Smooth scrolling for every page, plus the reveal that brings text in as you reach it. */
export default function Smooth() {
  useEffect(() => {
    startLenis();
    const root = document.documentElement;
    root.classList.add('js');
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); e.target.classList.add('in'); } }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.u-reveal').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}
