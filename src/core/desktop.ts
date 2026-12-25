import type { Library, Action } from "./models";
// Contrato de las operaciones que expone preload. Angular no accede al sistema de archivos.
interface Desktop {
  (op: "read"): Promise<Library>;
  (op: "save", data: Library): Promise<Library>;
  (op: "language", value: "en" | "es"): Promise<string>;
  (op: "pick" | "version"): Promise<string | undefined>;
  (op: "backup"): Promise<boolean>;
  (op: "restore"): Promise<Library | undefined>;
  (op: Action, arg: { i: number; j: number }): Promise<boolean | undefined>;
}
declare global {
  interface Window {
    hub: Desktop;
  }
}
export const hub = window.hub;
