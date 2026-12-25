// Requests every service's address. Fails only on clear signs of a dead link
// (DNS failure, 404, 410); many streaming sites answer bots with 403.
import { CATALOG } from '../src/data/catalog.ts';

const UA = 'Mozilla/5.0 (compatible; link-check)';
const dead = [];
const unsure = [];

async function check(s) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(s.url, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(20_000) });
      await res.body?.cancel();
      if (res.status === 404 || res.status === 410) dead.push(`${s.name}: ${res.status} ${s.url}`);
      else if (!res.ok) unsure.push(`${s.name}: ${res.status}`);
      return;
    } catch (e) {
      if (attempt === 0) continue;
      const code = e.cause?.code ?? e.name;
      (code === 'ENOTFOUND' ? dead : unsure).push(`${s.name}: ${code} ${s.url}`);
    }
  }
}

const queue = [...CATALOG];
await Promise.all(Array.from({ length: 10 }, async () => {
  for (let s = queue.shift(); s; s = queue.shift()) await check(s);
}));

console.log(`${CATALOG.length - dead.length - unsure.length} of ${CATALOG.length} answered normally.`);
if (unsure.length) console.log(`\nAnswered, but refused or slow for a script:\n  ${unsure.join('\n  ')}`);
if (dead.length) {
  console.error(`\nDead:\n  ${dead.join('\n  ')}`);
  process.exit(1);
}
