const { contextBridge, ipcRenderer } = require("electron");
// Solo se expone el canal de la biblioteca. El proceso principal valida cada operación.
contextBridge.exposeInMainWorld("hub", (op, arg) =>
  ipcRenderer.invoke("hub", op, arg),
);
