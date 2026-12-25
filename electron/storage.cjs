const statuses = require("../src/core/statuses.json");
const fs = require("node:fs"),
  path = require("node:path");
/** Admite fichas 1.0 sin estado ni fecha y rechaza rutas relativas antes de guardar. */
function validate(data) {
  const name = (v) => typeof v === "string" && v.trim().length > 0;
  const categories = data?.categories;
  if (
    !Array.isArray(data?.items) ||
    typeof data.dark !== "boolean" ||
    (data.language !== undefined && !["es", "en"].includes(data.language)) ||
    (categories !== undefined &&
      (!Array.isArray(categories) ||
        ((categories.length || data.items.length) &&
          !categories.some((c) => c && !c.hidden)) ||
        new Set(categories.map((c) => c?.name)).size !== categories.length ||
        !categories.every(
          (c) =>
            name(c?.name) &&
            typeof c.color === "string" &&
            typeof c.hidden === "boolean",
        ))) ||
    !data.items.every(
      (p) =>
        name(p?.name) &&
        name(p.group) &&
        Array.isArray(p.paths) &&
        p.paths.length &&
        p.paths.every(
          (d) => name(d) && !d.includes("\0") && path.isAbsolute(d),
        ) &&
        (p.description === undefined || typeof p.description === "string") &&
        (p.fav === undefined || typeof p.fav === "boolean") &&
        (p.lastOpened === undefined ||
          (Number.isSafeInteger(p.lastOpened) &&
            p.lastOpened >= 0 &&
            p.lastOpened < 8640000000000000)) &&
        (p.status === undefined || statuses.includes(p.status)),
    )
  )
    throw Error("Biblioteca no válida / Invalid library");
  return data;
}
/** Sustituye el archivo solo después de escribir la copia temporal completa. */
function write(file, data) {
  fs.writeFileSync(file + ".tmp", JSON.stringify(validate(data), null, 2));
  fs.renameSync(file + ".tmp", file);
}
/** Conserva la última versión legible por si el siguiente arranque falla. */
function saveLibrary(file, data) {
  validate(data);
  if (fs.existsSync(file)) fs.copyFileSync(file, file + ".bak");
  write(file, data);
}
/** Lee y valida una copia sin modificar la biblioteca actual. */
function read(file) {
  return validate(
    JSON.parse(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "")),
  );
}
/** Intenta recuperar la copia anterior. Conserva el original averiado para diagnóstico. */
function load(file) {
  if (!fs.existsSync(file))
    return { data: { dark: false, language: "es", items: [] } };
  try {
    return { data: read(file) };
  } catch (err) {
    if (!fs.existsSync(file + ".bak"))
      throw Error(
        "No se pudo leer / Cannot read " + file + " — " + err.message,
      );
    const data = read(file + ".bak");
    const damaged = file + "." + Date.now() + ".invalid";
    fs.copyFileSync(file, damaged);
    write(file, data);
    return { data, damaged };
  }
}
module.exports = { load, saveLibrary, read, validate };
