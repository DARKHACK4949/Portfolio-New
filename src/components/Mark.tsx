import { BAR, BOX, PATH } from '@/lib/mark';
export default function Mark() {
  return <svg viewBox={`${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}`} aria-hidden="true"><path d={PATH} fill="none" stroke="currentColor" strokeWidth={BAR} /></svg>;
}
