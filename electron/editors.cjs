const fs = require("node:fs"),
  path = require("node:path"),
  os = require("node:os");
const labels = {
  code: "VS Code",
  java: "Eclipse",
  python: "PyCharm",
  vs: "Visual Studio 2026",
};
/** Enumera el directorio sin interrumpir la carga si ya no está disponible. */
const list = (dir) => {
  try {
    return fs.readdirSync(dir);
  } catch {
    return [];
  }
};
/** Identifica la tecnología y el editor a partir de los archivos de la carpeta. */
function detect(names, platform = process.platform) {
  const files = names.map((n) => n.toLowerCase());
  const solutions = names.filter((n) => /\.slnx?$/i.test(n)).sort();
  const targets = solutions.length
    ? solutions
    : names.filter((n) => /\.(cs|fs|vb|vcx)proj$/i.test(n)).sort();
  let tech = "Carpeta",
    ide = "code";
  if (targets.length) {
    tech = "Visual Studio";
    if (platform === "win32") ide = "vs";
  } else if (files.includes("angular.json")) tech = "Angular";
  else if (
    files.some((n) =>
      /^(pom\.xml|(?:build|settings)\.gradle(?:\.kts)?|\.classpath|\.metadata)$|\.java$/.test(
        n,
      ),
    )
  ) {
    tech = "Java";
    ide = "java";
  } else if (
    files.some((n) =>
      /^(pyproject\.toml|requirements\.txt|pipfile|setup\.cfg|poetry\.lock|\.venv)$|\.pyw?$/.test(
        n,
      ),
    )
  ) {
    tech = "Python";
    ide = "python";
  } else if (files.includes("package.json")) tech = "Node.js";
  else if (files.includes("index.html")) tech = "HTML";
  return { tech, ide, targets, label: labels[ide] };
}
/** Propone ubicaciones del editor según el sistema operativo. */
function candidates(id) {
  const home = os.homedir(),
    win = process.platform === "win32",
    mac = process.platform === "darwin";
  const pf = process.env.ProgramFiles || "C:\\Program Files";
  const local = path.join(home, "AppData", "Local", "Programs");
  const found = [];
  if (win) {
    if (id === "code")
      for (const base of [local, pf])
        found.push(path.join(base, "Microsoft VS Code", "Code.exe"));
    if (id === "python")
      for (const base of [path.join(pf, "JetBrains"), local])
        for (const name of list(base).sort().reverse())
          if (/^PyCharm/i.test(name))
            found.push(path.join(base, name, "bin", "pycharm64.exe"));
    if (id === "java") {
      for (const base of [home, pf, "C:\\"])
        found.push(path.join(base, "eclipse", "eclipse.exe"));
      const base = path.join(home, "eclipse");
      for (const name of list(base))
        found.push(path.join(base, name, "eclipse", "eclipse.exe"));
    }
    if (id === "vs")
      for (const v of ["18", "2026"])
        for (const edition of [
          "Community",
          "Professional",
          "Enterprise",
          "Preview",
          "Insiders",
        ])
          found.push(
            path.join(
              pf,
              "Microsoft Visual Studio",
              v,
              edition,
              "Common7",
              "IDE",
              "devenv.exe",
            ),
          );
  } else if (mac) {
    for (const base of ["/Applications", path.join(home, "Applications")])
      for (const n of {
        java: ["Eclipse", "Eclipse Java"],
        python: ["PyCharm", "PyCharm CE"],
        code: ["Visual Studio Code"],
      }[id] || [])
        found.push(path.join(base, n + ".app"));
  } else {
    if (id === "java")
      found.push("/opt/eclipse/eclipse", path.join(home, "eclipse/eclipse"));
    if (id === "python")
      for (const name of list("/opt"))
        if (/^pycharm/i.test(name))
          found.push(path.join("/opt", name, "bin", "pycharm.sh"));
  }
  const command = win
    ? { code: "Code.exe", java: "eclipse.exe", python: "pycharm64.exe" }[id]
    : { code: "code", java: "eclipse", python: "pycharm" }[id];
  if (command)
    for (const d of [
      ...(process.env.PATH || "").split(path.delimiter),
      ...(!win
        ? ["/usr/local/bin", "/usr/bin", "/snap/bin", "/opt/homebrew/bin"]
        : []),
    ])
      if (path.isAbsolute(d)) found.push(path.join(d, command));
  return found;
}
/** Comprueba si la ruta seleccionada corresponde a una aplicación utilizable. */
function usable(f) {
  try {
    if (!f || !path.isAbsolute(f)) return false;
    if (process.platform === "darwin" && f.endsWith(".app"))
      return fs.statSync(f).isDirectory();
    fs.accessSync(f, fs.constants.X_OK);
    return fs.statSync(f).isFile();
  } catch {
    return false;
  }
}
/** Construye el programa y sus argumentos por separado para admitir rutas con espacios. */
function plan(id, exe, dir, target, workspace, platform = process.platform) {
  const args =
    id === "java" ? (workspace ? ["-data", dir] : []) : [target || dir];
  if (platform === "darwin" && exe.endsWith(".app"))
    return [
      "/usr/bin/open",
      id === "java"
        ? ["-n", "-a", exe, ...(args.length ? ["--args", ...args] : [])]
        : ["-a", exe, ...args],
    ];
  return [exe, args];
}
module.exports = { labels, detect, candidates, usable, plan, list };
