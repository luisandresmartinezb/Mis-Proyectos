const test = require("node:test"),
  assert = require("node:assert/strict");
const fs = require("node:fs"),
  path = require("node:path"),
  os = require("node:os");
const { info, github } = require("./metadata.cjs");
const { load, validate, saveLibrary } = require("./storage.cjs");
/** Aísla cada prueba en una carpeta temporal creada por el propio test. */
function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mis-proyectos-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}
test("Lee una biblioteca 1.0 y recupera el último JSON válido", (t) => {
  const dir = fixture(t),
    file = path.join(dir, "proyectos.json");
  const old = {
    dark: false,
    items: [{ name: "Web", group: "Personal", paths: [dir] }],
  };
  saveLibrary(file, old);
  assert.deepEqual(load(file).data, old);
  saveLibrary(file, { ...old, dark: true });
  fs.writeFileSync(file, "{");
  const recovered = load(file);
  assert.deepEqual(recovered.data, old);
  assert.equal(fs.readFileSync(recovered.damaged, "utf8"), "{");
});
test("Una importación incorrecta no sustituye la biblioteca", (t) => {
  const file = path.join(fixture(t), "proyectos.json"),
    old = { dark: true, items: [] };
  saveLibrary(file, old);
  assert.throws(() =>
    saveLibrary(file, {
      dark: true,
      items: [{ name: "A", group: "B", paths: ["../demo"] }],
    }),
  );
  assert.doesNotThrow(() =>
    validate({ dark: true, items: [], categories: [] }),
  );
  assert.throws(() =>
    validate({
      dark: true,
      items: [],
      categories: [{ name: "A", color: "#123456", hidden: true }],
    }),
  );
  assert.deepEqual(load(file).data, old);
});
test("Reconoce React, dev y la prioridad de start", (t) => {
  const dir = fixture(t),
    file = path.join(dir, "package.json");
  fs.writeFileSync(
    file,
    JSON.stringify({ dependencies: { react: "19" }, scripts: { dev: "vite" } }),
  );
  assert.equal(info(dir).tech, "React");
  assert.equal(info(dir).script, "npm run dev");
  fs.writeFileSync(
    file,
    JSON.stringify({ scripts: { dev: "vite", start: "node index.js" } }),
  );
  assert.equal(info(dir).script, "npm start");
});
test("Lee la rama y limita los enlaces al origen de GitHub", (t) => {
  const dir = fixture(t),
    git = path.join(dir, ".git");
  fs.mkdirSync(git);
  fs.writeFileSync(path.join(git, "HEAD"), "ref: refs/heads/feature/app\n");
  assert.equal(info(dir).branch, "feature/app");
  for (const url of [
    "git@github.com:demo/app.git",
    "https://github.com/demo/app",
    "https://github.com.example.org/demo/app",
  ]) {
    fs.writeFileSync(
      path.join(git, "config"),
      '[remote "origin"]\n url = ' + url,
    );
    assert.equal(
      github(dir),
      url.includes("example.org") ? undefined : "https://github.com/demo/app",
    );
  }
});

test("Guarda todos los estados, admite fichas antiguas y rechaza estados desconocidos", (t) => {
  const dir = fixture(t);
  const file = path.join(dir, "proyectos.json");
  const project = { name: "Web", paths: [dir], group: "Trabajo" };
  const library = { dark: false, items: [project] };
  for (const status of [undefined, ...require("../src/core/statuses.json")]) {
    project.status = status;
    saveLibrary(file, library);
    assert.equal(load(file).data.items[0].status, status);
  }
  project.status = "Desconocido";
  assert.throws(() => validate(library));
});
