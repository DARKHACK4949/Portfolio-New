'use client';
/* The three things to try in the Blast Radius case study: which components a change reaches, the cluttered version
   against the clear one, and white text checked on any colour. */
import { useRef, useState, type CSSProperties } from 'react';

const ALL = 'Accordion ActionList Alert Amount AnimateInteractions AnnouncementBanner AppBar Avatar Badge BaseAnimatedValue BaseHeaderFooter BaseMenu BaseMotion BladeProvider BottomBar BottomDock BottomNav BottomSheet Box Breadcrumb Button ButtonGroup Card Carousel Charts ChatInput ChatMessage Checkbox Chip Collapsible Counter CounterInput DatePicker DetailedView Divider DotLoader Drawer Dropdown Elevate EmptyState Fade FileUpload FilterChip FloatingActionButton Form FormGroup GenUI Icons Indicator InfoGroup Input InputGroup LightBox Link List ListView LiveAnnouncer Menu Modal Morph Move OverlayContextReset Pagination Popover PopupArrow Preview ProgressBar QuickFilters Radio RollingText Scale SegmentedControl Settings SideNav Skeleton SkipNav Slide Spark Spinner SpotlightPopoverTour Stagger StepGroup Switch Table Tabs Tag TimePicker Toast Tooltip TopNav TreeView TrustBadge Typography VisuallyHidden'.split(' ');
const SHARED = 'Accordion Avatar BaseMenu Button Charts ChatInput ChatMessage Chip CounterInput DatePicker FileUpload FilterChip GenUI Input InputGroup Link Pagination QuickFilters SegmentedControl SideNav Table Tabs TimePicker ButtonGroup'.split(' ');
const ONLY = 'Button ButtonGroup Alert Card ChatInput Collapsible DatePicker Dropdown GenUI Pagination Preview SpotlightPopoverTour TimePicker Toast'.split(' ');
const MID = ALL.indexOf('Button');

function Names() {
  const [two, setTwo] = useState(false), on = two ? ONLY : SHARED;
  return (
    <div className="br-box">
      <div className="br-seg" data-two={two || undefined} role="group" aria-label="What to change">
        <i aria-hidden="true" />
        <button type="button" aria-pressed={!two} onClick={() => setTwo(false)}>Shared 8px value</button>
        <button type="button" aria-pressed={two} onClick={() => setTwo(true)}>Only the button</button>
      </div>
      <p className="br-say" aria-live="polite">{two ? `${on.length} components: Button and what uses it` : `${on.length} components change, not just Button`}</p>
      {/* the change spreads outward from Button */}
      <p className="br-names">{ALL.map((n, i) => <span key={n} className={on.includes(n) ? (i === MID ? 'on src' : 'on') : undefined} style={{ '--d': `${Math.min(500, Math.abs(i - MID) * 9)}ms` } as CSSProperties}>{n}</span>)}</p>
    </div>
  );
}

function Compare() {
  const r = useRef<HTMLDivElement>(null);
  return (
    <>
      <div className="br-cmp" ref={r}>
        <img src="/media/case/blast-too-much.webp" alt="Early version: the number 24, a chart of lines, a long list of names and several warnings on one screen" loading="lazy" decoding="async" draggable={false} />
        <img src="/media/case/blast-one-message.webp" alt="Final version: one headline, one comparison of three corners and a button with a safer option" loading="lazy" decoding="async" draggable={false} />
        <b aria-hidden="true"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2"><path d="M7 5l-5 5 5 5M13 5l5 5-5 5" /></svg></b>
        <input type="range" min="0" max="100" defaultValue="50" aria-label="Compare the early version with the final one" onInput={(e) => r.current!.style.setProperty('--x', `${e.currentTarget.value}%`)} />
      </div>
      <div className="br-ends"><span>Too much</span><span>One message</span></div>
    </>
  );
}

const COLOURS = [['Blue today', '#1566f1'], ['Orange', '#f97316'], ['Darker orange', '#bd5710'], ['Green', '#16a34a'], ['Teal', '#19bea2'], ['Purple', '#7c3aed']];
const lum = (h: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => { const x = parseInt(h.slice(i, i + 2), 16) / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

function Contrast() {
  const [c, setC] = useState('#f97316'), q = 1.05 / (lum(c) + 0.05);
  return (
    <div className="br-box br-con">
      <div className="br-btn" style={{ background: c }}>Pay now</div>
      {/* rounded down, so a colour that just misses 4.5 never reads as a pass */}
      <p className="br-say" aria-live="polite">{(Math.floor(q * 10) / 10).toFixed(1)} to 1. {q >= 4.5 ? 'Easy enough to read' : 'Too hard to read'}</p>
      <div className="br-sw">
        {COLOURS.map(([n, h]) => <button key={h} type="button" aria-label={n} aria-pressed={h === c} style={{ '--c': h } as CSSProperties} onClick={() => setC(h)} />)}
        <label>Any colour<input type="color" value={c} onChange={(e) => setC(e.target.value)} /></label>
      </div>
    </div>
  );
}

export default function Blast({ show }: { show: 'names' | 'compare' | 'contrast' }) {
  return show === 'names' ? <Names /> : show === 'compare' ? <Compare /> : <Contrast />;
}
