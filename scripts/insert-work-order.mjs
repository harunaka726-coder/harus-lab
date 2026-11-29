/**
 * Insert (or move) a work to a given order and shift the rest down.
 *
 * Usage:
 *   node scripts/insert-work-order.mjs <slug> <order>
 *
 * Example (put HumGuesser at 12; akiya / goo-choki / … move to 13+):
 *   node scripts/insert-work-order.mjs hum-guesser 12
 *
 * Only touches works whose current order is < 100 (featured band).
 * Others (100+) stay as-is.
 */
import fs from 'node:fs';
import path from 'node:path';

const [, , slug, orderRaw] = process.argv;
const insertAt = Number(orderRaw);

if (!slug || !Number.isInteger(insertAt) || insertAt < 1) {
  console.error('Usage: node scripts/insert-work-order.mjs <slug> <order>');
  process.exit(1);
}

const dir = path.resolve('src/content/works');
const FEATURED_MAX = 99;

/** @type {{ slug: string, file: string, order: number, text: string }[]} */
const entries = [];

for (const file of fs.readdirSync(dir)) {
  if (!file.endsWith('.mdoc')) continue;
  const full = path.join(dir, file);
  const text = fs.readFileSync(full, 'utf8');
  const m = text.match(/^order:\s*(\d+)\s*$/m);
  if (!m) continue;
  const order = Number(m[1]);
  if (order > FEATURED_MAX) continue;
  entries.push({
    slug: file.replace(/\.mdoc$/, ''),
    file: full,
    order,
    text,
  });
}

const target = entries.find((e) => e.slug === slug);
if (!target) {
  console.error(`Not found in featured band (order < ${FEATURED_MAX + 1}): ${slug}`);
  process.exit(1);
}

const others = entries
  .filter((e) => e.slug !== slug)
  .sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));

const idx = Math.min(Math.max(insertAt - 1, 0), others.length);
const next = [...others.slice(0, idx), target, ...others.slice(idx)];

for (let i = 0; i < next.length; i++) {
  const e = next[i];
  const newOrder = i + 1;
  if (e.order === newOrder) continue;
  const updated = e.text.replace(/^order:\s*\d+\s*$/m, `order: ${newOrder}`);
  fs.writeFileSync(e.file, updated);
  console.log(`${e.slug}: ${e.order} -> ${newOrder}`);
}

console.log(`Done. ${slug} is now order ${insertAt} (featured 1..${next.length}).`);
