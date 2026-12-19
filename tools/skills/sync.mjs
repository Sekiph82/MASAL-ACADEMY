// Copies canonical skills from tools/skills/ to .claude/skills/ (local, uncommitted).
import { cpSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
const src = 'tools/skills';
const dst = '.claude/skills';
mkdirSync(dst, { recursive: true });
for (const name of readdirSync(src)) {
  const p = join(src, name);
  if (statSync(p).isDirectory()) {
    cpSync(p, join(dst, name), { recursive: true });
    console.log(`synced ${name}`);
  }
}
