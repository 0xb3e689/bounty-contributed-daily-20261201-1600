/**
 * Entry for make.fun bounty-contributed-daily-20261201-1600.
 * Node 22+ standard library only, offline & deterministic.
 * Reads BOUNTY.json from BOT_DIR, validates its structure, and writes
 * the normalized payload to OUTPUT_DIR/BOUNTY.json.
 */

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

interface BountyManifest {
  bounties: string[];
}

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function loadAndValidateManifest(botDir: string): BountyManifest {
  const sourcePath = join(botDir, 'BOUNTY.json');
  const raw = readFileSync(sourcePath, 'utf8');
  const parsed = JSON.parse(raw) as Partial<BountyManifest>;

  if (!Array.isArray(parsed.bounties) || parsed.bounties.length === 0 || parsed.bounties.length > 100) {
    throw new Error('BOUNTY.json must contain a "bounties" array with 1 to 100 entries.');
  }

  const seen = new Set<string>();
  const cleaned: string[] = [];

  for (const item of parsed.bounties) {
    if (typeof item !== 'string' || item.trim().length === 0) {
      throw new Error('Each entry in "bounties" must be a non-empty string.');
    }
    const normalized = item.trim();
    if (!seen.has(normalized)) {
      seen.add(normalized);
      cleaned.push(normalized);
    }
  }

  return { bounties: cleaned };
}

function main(): void {
  const manifest = loadAndValidateManifest(BOT_DIR);
  mkdirSync(OUTPUT_DIR, { recursive: true });
  const targetPath = join(OUTPUT_DIR, 'BOUNTY.json');
  writeFileSync(targetPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
}

try {
  main();
} catch (err) {
  console.error(`Failed to write BOUNTY.json: ${(err as Error).message}`);
  process.exit(1);
}
