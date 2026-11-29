// Copies the website's content files into the app. They are the starting content the app ships with; the live
// content comes from the Yuwa CRM (/api/content). Run after changing ../Yuwa/content: npm run sync
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const from = process.env.YUWA_WEB ?? join(root, "..", "Yuwa");
const to = join(root, "src", "content");
mkdirSync(to, { recursive: true });

for (const name of ["model", "services", "images", "work", "story", "site", "booking", "policy", "legal", "journal"]) {
  const target = join(to, `${name}.ts`);
  copyFileSync(join(from, "content", `${name}.ts`), target);
  writeFileSync(target, `// SYNCED from the website (content/${name}.ts). Do not edit here: run \`npm run sync\`.\n${readFileSync(target, "utf8")}`);
  console.log(`synced ${name}.ts`);
}
