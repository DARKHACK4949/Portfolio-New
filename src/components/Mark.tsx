import { BOX, PATH } from '@/lib/mark';
export default function Mark({ className }: { className?: string }) {
  return <svg className={className} viewBox={`${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}`} aria-hidden="true"><path d={PATH} fill="currentColor" /></svg>;
}
