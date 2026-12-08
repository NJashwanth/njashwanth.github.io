/** Role dates are stored as 'YYYY-MM'; a role with no end date is current. Shared by render.ts and main.ts. */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function parse(ym: string) {
  const [y, m] = ym.split('-').map(Number);
  return { y, m };
}

/** 'YYYY-MM' for the month containing `date` (local time). */
export function monthOf(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

/** '2025-02' → 'Feb 2025'. */
export function formatMonth(ym: string) {
  const { y, m } = parse(ym);
  return `${MONTHS[m - 1]} ${y}`;
}

/** Inclusive month count, as LinkedIn shows it: Mar 2024 to Jun 2024 is 4 mos. */
export function duration(start: string, end: string) {
  const a = parse(start);
  const b = parse(end);
  const total = Math.max(1, (b.y - a.y) * 12 + (b.m - a.m) + 1);
  const years = Math.floor(total / 12);
  const months = total % 12;
  const parts = [];
  if (years) parts.push(`${years} ${years === 1 ? 'yr' : 'yrs'}`);
  if (months) parts.push(`${months} ${months === 1 ? 'mo' : 'mos'}`);
  return parts.join(' ');
}
