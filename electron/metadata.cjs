const fs = require("node:fs"),
  path = require("node:path");
const { detect, list } = require("./editors.cjs");
/** Lee solo archivos pequeños de metadatos. Una carpeta ausente no bloquea la biblioteca. */
function text(file) {
  try {
    const stat = fs.statSync(file);
    if (stat.isFile() && stat.size < 2_000_000)
      return fs.readFileSync(file, "utf8");
  } catch {}
  return "";
}
/** Reconoce origin HTTPS o SSH y construye una URL pública sin credenciales ni parámetros. */
function github(dir) {
  const config = text(path.join(dir, ".git", "config"));
  const origin = config
    .split(/^\s*\[/m)
    .find((s) => s.startsWith('remote "origin"]'));
  const match = origin?.match(
    /^[ \t]*url\s*=\s*(?:https:\/\/github\.com\/|git@github\.com:)([\w-]+\/[\w.-]+)\/?\s*$/im,
  );
  if (!match) return;
  const slug = match[1].replace(/\.git$/i, "");
  if (/\/\.{0,2}$/.test(slug)) return;
  return "https://github.com/" + slug;
}
/** Detecta editor, framework, rama y comando disponible sin ejecutar código del proyecto. */
function info(dir) {
  let exists = false,
    pkg = {};
  try {
    exists = fs.statSync(dir).isDirectory();
  } catch {}
  try {
    pkg = JSON.parse(text(path.join(dir, "package.json"))) || {};
  } catch {}
  const meta = detect(list(dir));
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  if (meta.tech === "Node.js") {
    for (const [key, label] of Object.entries({
      "@angular/core": "Angular",
      next: "Next.js",
      react: "React",
      vue: "Vue",
      express: "Express",
      svelte: "Svelte",
    })) {
      if (deps[key]) {
        meta.tech = label;
        break;
      }
    }
  }
  const key = ["start", "dev"].find(
    (k) => typeof pkg.scripts?.[k] === "string" && pkg.scripts[k].trim(),
  );
  const head = text(path.join(dir, ".git", "HEAD")).trim();
  const branch = head.startsWith("ref: refs/heads/")
    ? head.slice(16)
    : head.slice(0, 8);
  return {
    ...meta,
    exists,
    start: key ? pkg.scripts[key] : "",
    script: key === "dev" ? "npm run dev" : key ? "npm start" : "",
    html: fs.existsSync(path.join(dir, "index.html")),
    branch,
    github: !!github(dir),
  };
}
module.exports = { info, github };
