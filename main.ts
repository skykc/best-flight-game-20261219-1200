// SENJA RUNWAY hand-in program.
//
// The game itself is the static site under game/ beside this file
// (game/index.html plus its ES modules, no library, no network).
// This program copies game/ and screenshots/ from beside itself into
// the output directory and writes dossier.json there with the vendored
// make.fun library, which is what the judge reads.
//
// Paths are resolved from this file's own location (import.meta.url),
// never from the working directory, so the grader can run it from
// anywhere. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for
// /output:  MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The output directory itself is never removed (the grader may mount
// it read-only at the top level); only the entries we own are cleared.
mkdirSync(outputDir, { recursive: true });
for (const owned of ['game', 'screenshots', 'dossier.json']) {
  rmSync(join(outputDir, owned), { recursive: true, force: true });
}

cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// The scorer's caps: dossier text budget, at most four screenshots of
// at most 256 KiB each, and the game file-count / size ceilings.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  const shots = readdirSync(join(outputDir, 'screenshots')).sort();
  console.log(`SENJA RUNWAY: game + ${shots.length} screenshots (${shots.join(', ')}) -> ${outputDir}`);
  console.log(`dossier.json written (${dossier.length} bytes)`);
} catch (error) {
  if (error instanceof DossierError) {
    console.error(`SENJA RUNWAY dossier refused: ${error.message}`);
    process.exitCode = 1;
  } else {
    throw error;
  }
}
