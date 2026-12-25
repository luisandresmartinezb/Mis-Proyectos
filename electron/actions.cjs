const { app, dialog, shell } = require("electron");
const fs = require("node:fs"),
  path = require("node:path"),
  { spawn } = require("node:child_process");
const { labels, candidates, usable, plan } = require("./editors.cjs");
const { github } = require("./metadata.cjs");
/** Lanza un programa independiente. Solo confirma que el proceso llegó a arrancar. */
function launch(exe, args, cwd) {
  return new Promise((ok, fail) => {
    const child = spawn(exe, args, { cwd, detached: true, stdio: "ignore" });
    child.once("error", fail);
    child.once("spawn", () => {
      child.unref();
      ok();
    });
  });
}
/** Abre una carpeta, editor, repositorio o terminal. Para npm exige confirmación previa. */
async function perform(op, dir, meta, win, tr) {
  if (op === "github") {
    const url = github(dir);
    if (!url) return;
    await shell.openExternal(url);
    return true;
  }
  if (op === "folder" || (op === "run" && !meta.start && meta.html)) {
    const error = await shell.openPath(
      op === "folder" ? dir : path.join(dir, "index.html"),
    );
    if (error) throw Error(error);
  }
  if (op === "code" || op === "editor" || op === "configure") {
    const id = op === "code" ? "code" : meta.ide;
    const preferences = path.join(app.getPath("userData"), "editores.json");
    let config = {};
    try {
      config = JSON.parse(fs.readFileSync(preferences, "utf8"));
    } catch {}
    let exe = usable(config[id]) ? config[id] : candidates(id).find(usable);
    if (!exe || op === "configure") {
      const selection = await dialog.showOpenDialog(win, {
        title:
          tr("Selecciona la aplicación ", "Select the application ") +
          labels[id],
        properties: ["openFile"],
        ...(process.platform === "win32"
          ? { filters: [{ name: labels[id], extensions: ["exe"] }] }
          : {}),
      });
      if (selection.canceled) return;
      exe = selection.filePaths[0];
      if (!usable(exe))
        throw Error(
          tr(
            "Selecciona un ejecutable o una aplicación válida.",
            "Select a valid application or executable.",
          ),
        );
      config[id] = exe;
      fs.writeFileSync(preferences, JSON.stringify(config, null, 2));
      if (op === "configure") return;
    }
    let target,
      workspace = false;
    if (id === "vs") {
      let index = 0;
      if (meta.targets.length > 1) {
        const res = await dialog.showOpenDialog(win, {
          title: tr(
            "Elige la solución o el proyecto",
            "Choose a solution or project",
          ),
          defaultPath: dir,
          properties: ["openFile"],
          filters: [
            {
              name: "Visual Studio",
              extensions: [
                "sln",
                "slnx",
                "csproj",
                "fsproj",
                "vbproj",
                "vcxproj",
              ],
            },
          ],
        });
        if (res.canceled) return;
        target = res.filePaths[0];
      } else target = path.join(dir, meta.targets[index]);
    }
    if (id === "java") {
      workspace = fs.existsSync(path.join(dir, ".metadata"));
      if (!workspace) {
        const res = await dialog.showMessageBox(win, {
          message: tr("Abrir Eclipse", "Open Eclipse"),
          detail:
            tr(
              "Si el proyecto aún no está en tu espacio de trabajo, usa File → Open Projects from File System… y pega esta ruta en Directory.\n\n",
              "If the project is not in your workspace yet, use File → Open Projects from File System… and paste this path into Directory.\n\n",
            ) + dir,
          buttons: [
            tr("Copiar ruta y abrir Eclipse", "Copy path and open Eclipse"),
            tr("Abrir Eclipse", "Open Eclipse"),
            tr("Cancelar", "Cancel"),
          ],
          cancelId: 2,
        });
        if (res.response === 2) return;
        if (res.response === 0) require("electron").clipboard.writeText(dir);
      }
    }
    const [bin, args] = plan(id, exe, dir, target, workspace);
    await launch(bin, args, path.dirname(process.execPath));
  }
  if (op === "run" && meta.start) {
    const choice = await dialog.showMessageBox(win, {
      message: tr("¿Ejecutar ", "Run ") + meta.script + "?",
      detail:
        dir +
        "\n\n" +
        meta.start +
        tr(
          "\n\nEjecuta solo proyectos de confianza. Cierra la consola para detener el servidor.",
          "\n\nOnly run trusted projects. Close the terminal to stop the server.",
        ),
      buttons: [tr("Cancelar", "Cancel"), tr("Ejecutar", "Run")],
      cancelId: 0,
    });
    if (choice.response !== 1) return;
  }
  if (op === "terminal" || (op === "run" && meta.start)) {
    const command = op === "terminal" ? "" : meta.script;
    if (process.platform === "darwin")
      return launch(
        "/usr/bin/osascript",
        [
          "-e",
          "on run argv",
          "-e",
          'tell application "Terminal" to do script "cd " & quoted form of (item 1 of argv) & (item 2 of argv)',
          "-e",
          "end run",
          dir,
          command ? " && " + command : "",
        ],
        dir,
      ).then(() => true);
    if (process.platform === "linux") {
      for (const [exe, args] of [
        ["/usr/bin/x-terminal-emulator", ["-e"]],
        ["/usr/bin/gnome-terminal", ["--"]],
        ["/usr/bin/konsole", ["-e"]],
        ["/usr/bin/xterm", ["-e"]],
      ])
        if (usable(exe))
          return launch(
            exe,
            command ? [...args, ...command.split(" ")] : [],
            dir,
          ).then(() => true);
      throw Error(
        tr(
          "Abre una terminal en la carpeta.",
          "Open a terminal in the folder.",
        ),
      );
    }
    await launch(
      path.join(process.env.SystemRoot, "System32/cmd.exe"),
      command ? ["/d", "/k", command] : ["/d", "/k"],
      dir,
    );
  }
  return true;
}
module.exports = { perform };
