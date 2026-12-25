const fs = require("fs"),
  icons = require("lucide");
fs.mkdirSync("dist", { recursive: true });
/** Convierte la definición de un icono de Lucide en marcado para Angular. */
const svg = (name) =>
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
  icons[name]
    .map(
      ([tag, props]) =>
        "<" +
        tag +
        " " +
        Object.entries(props)
          .map(([k, v]) => k + '="' + v + '"')
          .join(" ") +
        "/>",
    )
    .join("") +
  "</svg>";
// Expande los iconos antes de que Angular compile las plantillas.
for (const file of fs.globSync("src/**/*.html")) {
  if (file.endsWith(".generated.html")) continue;
  fs.writeFileSync(
    file.replace(".html", ".generated.html"),
    fs.readFileSync(file, "utf8").replace(/#(\w+)#/g, (_, name) => svg(name)),
  );
}
require("child_process").execFileSync(
  process.execPath,
  [
    "node_modules/@angular/compiler-cli/bundles/src/bin/ngc.js",
    "-p",
    "tsconfig.json",
  ],
  { stdio: "inherit" },
);
require("esbuild").build({
  plugins: [
    {
      name: "angular",
      setup(b) {
        b.onLoad({ filter: /\.mjs$/ }, async ({ path }) => {
          if (!path.includes("@angular")) return;
          const { default: linker } =
            await import("@angular/compiler-cli/linker/babel");
          return {
            contents: require("@babel/core").transformFileSync(path, {
              plugins: [linker],
              configFile: false,
              babelrc: false,
            }).code,
          };
        });
      },
    },
  ],
  entryPoints: ["compiled/app.js"],
  bundle: true,
  minify: true,
  define: { ngDevMode: "false" },
  outfile: "dist/app.js",
});
fs.copyFileSync("src/style.css", "dist/style.css");
fs.writeFileSync(
  "dist/index.html",
  `<!doctype html><html lang="es"><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'self'; style-src 'self' 'unsafe-inline'"><title>Mis Proyectos</title><link rel="stylesheet" href="style.css"><body><hub-app></hub-app><script src="app.js"></script></body></html>`,
);
fs.copyFileSync("build/icon.png", "dist/icon.png");
