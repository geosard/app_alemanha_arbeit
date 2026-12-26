import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const packsPath = path.join(rootDir, "src", "data", "packs.ts");
const publicDir = path.join(rootDir, "public");

if (!fs.existsSync(packsPath)) {
  console.error(`ERRO: arquivo não encontrado: ${packsPath}`);
  process.exit(1);
}

const source = fs.readFileSync(packsPath, "utf8");
const audioMatches = [...source.matchAll(/audio:\s*["']([^"']+)["']/g)].map((m) => m[1]);
const uniqueAudios = [...new Set(audioMatches)];

if (uniqueAudios.length === 0) {
  console.error("ERRO: nenhum campo audio encontrado em src/data/packs.ts");
  process.exit(1);
}

const invalidPaths = uniqueAudios.filter((p) => p.startsWith("/"));
const missing = [];
const found = [];

for (const relPath of uniqueAudios) {
  const cleanRel = relPath.replace(/^\/+/, "");
  const fullPath = path.join(publicDir, cleanRel);
  if (fs.existsSync(fullPath)) {
    found.push(cleanRel);
  } else {
    missing.push(cleanRel);
  }
}

console.log(`Áudios referenciados em packs.ts: ${uniqueAudios.length}`);
console.log(`Encontrados em public/: ${found.length}`);
console.log(`Faltando em public/: ${missing.length}`);

if (invalidPaths.length > 0) {
  console.error("\nCaminhos com barra inicial (devem ser relativos):");
  for (const p of invalidPaths) {
    console.error(`  - ${p}`);
  }
}

if (missing.length > 0) {
  console.error("\nArquivos .mp3 faltando:");
  for (const p of missing) {
    console.error(`  - public/${p}`);
  }
}

if (invalidPaths.length > 0 || missing.length > 0) {
  process.exit(1);
}

console.log("\nOK: todos os áudios referenciados existem em public/audio/.");
