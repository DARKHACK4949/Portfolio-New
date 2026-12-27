'use client';
/* The footer sheet on every page: one line, and every way to reach Sanyam. Email copies on click. */
import { useState } from 'react';

const EMAIL = 'sanyamsharma4978@gmail.com';

export default function Footer() {
  const [copied, setCopied] = useState(false);
  const copy = async (e: React.MouseEvent) => {
    e.preventDefault();
    try { await navigator.clipboard.writeText(EMAIL); } catch { location.href = `mailto:${EMAIL}`; return; }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };
  return (
    <footer className="foot" id="contact">
      <div className="col foot-in">
        <div>
          <h2 className="foot-t">Let&apos;s get connected</h2>
          <p className="foot-s">Building something that has to hold up? Say hello, I read everything.</p>
        </div>
        <nav className="foot-l" aria-label="Elsewhere">
          <ul>
            <li><a href="https://www.linkedin.com/in/sanyamsharma98/" target="_blank" rel="noopener">LinkedIn</a></li>
            <li className="copy"><a href={`mailto:${EMAIL}`} onClick={copy} aria-label={`Copy email address ${EMAIL}`}>Email</a><span className={copied ? 'on' : ''} role="status">{copied ? 'Copied!' : ''}</span></li>
            <li><a href="/media/Sanyam_Sharma_Resume.pdf?v=2" target="_blank" rel="noopener">Resume</a></li>
          </ul>
          <ul>
            <li><a href="/#work">Work</a></li>
            <li><a href="/playground">Playground</a></li>
            <li><a href="/about">About</a></li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
