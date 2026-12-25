const { app, BrowserWindow, dialog, ipcMain } = require("electron");
const fs = require("node:fs"),
  path = require("node:path");
const file = path.join(app.getPath("userData"), "proyectos.json");
const { perform } = require("./actions.cjs");
const { info } = require("./metadata.cjs");
const { load, read, saveLibrary } = require("./storage.cjs");
let data, win;
/** Selecciona el idioma de los mensajes nativos según la preferencia guardada. */
const tr = (es, en) => (data?.language === "en" ? en : es);
/** Guarda el estado actual y mantiene una copia anterior recuperable. */

function save() {
  saveLibrary(file, data);
}

/** Comprueba la ventana de origen y dirige cada petición al servicio correspondiente. */
ipcMain.handle("hub", async (e, op, arg) => {
  if (
    e.sender !== win.webContents ||
    e.senderFrame !== win.webContents.mainFrame
  )
    throw Error(tr("Origen incorrecto", "Invalid source"));
  if (op === "version") return app.getVersion();
  if (op === "backup") {
    const { filePath } = await dialog.showSaveDialog(win, {
      defaultPath: "mis-proyectos-copia.json",
      filters: [{ name: "JSON", extensions: ["json"] }],
    });
    if (!filePath) return false;
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    return true;
  }
  if (op === "restore") {
    const { filePaths } = await dialog.showOpenDialog(win, {
      properties: ["openFile"],
      filters: [{ name: "JSON", extensions: ["json"] }],
    });
    if (!filePaths.length) return;
    const incoming = read(filePaths[0]);
    const choice = await dialog.showMessageBox(win, {
      message: tr("¿Reemplazar la biblioteca?", "Replace library?"),
      detail:
        tr(
          "Se guardará una copia local antes de importar. Proyectos: ",
          "A local copy will be saved first. Projects: ",
        ) + incoming.items.length,
      buttons: [tr("Cancelar", "Cancel"), tr("Importar", "Import")],
      cancelId: 0,
      defaultId: 0,
    });
    if (choice.response !== 1) return;
    if (fs.existsSync(file))
      fs.copyFileSync(file, file + "." + Date.now() + ".pre-import");
    saveLibrary(file, incoming);
    data = incoming;
    op = "read";
  }
  if (op === "language") {
    if (!["en", "es"].includes(arg)) throw Error("Invalid language");
    const old = data.language;
    try {
      data.language = arg;
      save();
      return arg;
    } catch (err) {
      data.language = old;
      throw err;
    }
  }
  if (op === "pick")
    return (
      await dialog.showOpenDialog(win, {
        title: tr("Elegir carpeta", "Choose folder"),
        properties: ["openDirectory"],
      })
    ).filePaths[0];
  if (op === "save") {
    const old = data;
    try {
      data = arg;
      save();
    } catch (err) {
      data = old;
      throw err;
    }
  }
  if (op === "read" || op === "save")
    return {
      ...data,
      items: data.items.map((p) => ({ ...p, details: p.paths.map(info) })),
    };
  if (
    ![
      "folder",
      "run",
      "editor",
      "configure",
      "code",
      "terminal",
      "github",
    ].includes(op) ||
    !Number.isInteger(arg?.i) ||
    !Number.isInteger(arg?.j) ||
    !data.items[arg.i]?.paths[arg.j]
  )
    throw Error(tr("Acción no válida", "Invalid action"));
  const dir = data.items[arg.i].paths[arg.j],
    meta = info(dir);
  if (!meta.exists)
    throw Error(
      tr(
        "Edita el proyecto y selecciona una carpeta válida.",
        "Edit the project and select a valid folder.",
      ),
    );
  const project = data.items[arg.i];
  const opened = await perform(op, dir, meta, win, tr);
  if (opened && data.items.includes(project)) {
    project.lastOpened = Date.now();
    save();
  }
  return opened;
});
app
  .whenReady()
  .then(async () => {
    const result = load(file);
    data = result.data;
    if (result.damaged)
      dialog.showErrorBox(
        tr("Copia recuperada", "Backup restored"),
        tr("Original conservado en ", "Original kept at ") + result.damaged,
      );
    win = new BrowserWindow({
      icon: path.join(__dirname, "../dist/icon.png"),
      width: 1180,
      height: 790,
      minWidth: 930,
      minHeight: 660,
      autoHideMenuBar: true,
      webPreferences: {
        preload: path.join(__dirname, "preload.cjs"),
        sandbox: true,
        contextIsolation: true,
        nodeIntegration: false,
      },
    });
    win.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
    win.webContents.on("will-navigate", (e) => e.preventDefault());
    await win.loadFile(path.join(__dirname, "../dist/index.html"));
  })
  .catch((err) => {
    dialog.showErrorBox(tr("Error al iniciar", "Startup error"), err.message);
    app.quit();
  });
app.on("window-all-closed", () => app.quit());
