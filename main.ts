// main.ts — household budget site entrypoint (program/v1).
// Copies app/ and screenshots/ into the output directory and writes
// dossier.json with buildDossier from vendor/makefun-frontend.ts.
// Runs with Node 22 type stripping: erasable-only TypeScript, stdlib only.
// Always exits 0: rendering problems are reported, never fatal.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot: string = dirname(fileURLToPath(import.meta.url));
const outputDir: string = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const dossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
  app_path_max_bytes: 1000,
};

function countFiles(dir: string): number {
  if (!existsSync(dir)) return 0;
  let n: number = 0;
  for (const entry of readdirSync(dir)) {
    const p: string = join(dir, entry);
    n += statSync(p).isDirectory() ? countFiles(p) : 1;
  }
  return n;
}

function copyTree(source: string, target: string): number {
  if (!existsSync(source)) return 0;
  mkdirSync(target, { recursive: true });
  cpSync(source, target, { recursive: true, force: true });
  return 1;
}

function main(): void {
  try {
    mkdirSync(outputDir, { recursive: true });
    const appDir: string = join(outputDir, "app");
    const shotsDir: string = join(outputDir, "screenshots");
    rmSync(appDir, { recursive: true, force: true });
    rmSync(shotsDir, { recursive: true, force: true });
    copyTree(join(repoRoot, "app"), appDir);
    copyTree(join(repoRoot, "screenshots"), shotsDir);
    const dossier: Uint8Array = buildDossier(outputDir, dossierCaps);
    writeFileSync(join(outputDir, "dossier.json"), dossier);
    console.log("household-budget-site: copied " + countFiles(appDir) + " app files, " + countFiles(shotsDir) + " screenshots; wrote " + outputDir + "/dossier.json (" + dossier.length + " bytes)");
  } catch (err) {
    console.log("household-budget-site: build failed gracefully: " + String(err));
  }
}

main();
