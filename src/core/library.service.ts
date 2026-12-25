import statuses from "./statuses.json";
import { Injectable, signal } from "@angular/core";
import { Language } from "../i18n/language";
import { hub } from "./desktop";
import type { Library, Project, Row, Category, Action } from "./models";
@Injectable({ providedIn: "root" })
export class LibraryService extends Language {
  // Electron valida la misma lista al guardar e importar proyectos.
  readonly statuses = statuses;
  status = "";
  order = "fav";
  version = signal("");
  notice = signal("");
  /** Exporta, restaura o actualiza la biblioteca. Cancelar el diálogo conserva los datos. */
  async transfer(op: "backup" | "restore" | "read") {
    this.notice.set("");
    this.error.set("");
    try {
      if (op === "backup") {
        if (await hub(op)) this.notice.set("Copia guardada");
        return;
      }
      const data = op === "restore" ? await hub("restore") : await hub("read");
      if (data) {
        this.load(data);
        if (op === "restore") {
          this.clear();
          this.notice.set("Biblioteca importada");
        }
      }
    } catch (e) {
      this.error.set(String(e));
    }
  }
  /** Restablece los filtros para volver a mostrar todas las fichas. */
  clear() {
    this.query = "";
    this.filter = "Todos";
    this.status = "";
  }
  /** Cambia el idioma de la pantalla solo cuando Electron confirma que lo guardó. */
  async switchLanguage() {
    try {
      const lang = this.english() ? "es" : "en";
      await hub("language", lang);
      this.updateLanguage(lang === "en");
      this.error.set("");
    } catch (e: unknown) {
      this.error.set(e instanceof Error ? e.message : String(e));
    }
  }

  state = signal<{ items: Project[]; dark: boolean; categories: Category[] }>({
    items: [],
    categories: [],
    dark: false,
  });
  rows: Row[] = [];
  removing: Row | null = null;
  destination: Row | null = null;
  /** Carga la biblioteca y reconstruye las categorías que falten en versiones antiguas. */
  load(s: Library) {
    this.updateLanguage(s.language === "en");
    const categories: Category[] = s.categories ?? [];
    for (const p of s.items)
      if (!categories.some((c) => c.name === p.group))
        categories.push({ name: p.group, color: "#8591a8", hidden: false });
    this.state.set({ ...s, categories });
  }
  /** Reconoce las etiquetas heredadas sin borrar las asignaciones de fichas antiguas. */
  private legacy(c: Category) {
    return (
      !c.custom && ["Empresa", "Personal", "Estudios", "Otro"].includes(c.name)
    );
  }
  /** El lateral solo muestra categorías elegidas por el usuario con fichas asociadas. */
  get groups() {
    return this.state()
      .categories.filter(
        (c) =>
          !c.hidden &&
          !this.legacy(c) &&
          this.items.some((p) => p.group === c.name),
      )
      .map((c) => c.name);
  }
  /** Permite conservar la categoría de una ficha aunque esté oculta. */
  get choices() {
    return this.state()
      .categories.filter(
        (c) =>
          (!c.hidden && !this.legacy(c)) ||
          c.name === this.items[this.edit]?.group,
      )
      .map((c) => c.name);
  }
  /** Busca el color que identifica la categoría en cada ficha. */
  color(name: string) {
    return this.state().categories.find((c) => c.name === name)?.color;
  }
  /** Prepara una copia editable de las categorías para poder cancelar sin perder datos. */
  manage() {
    this.rows = this.state()
      .categories.filter(
        (c) => !this.legacy(c) || this.items.some((p) => p.group === c.name),
      )
      .map((c) => ({
        ...c,
        sources: [c.name],
      }));
    if (!this.rows.length) this.addGroup();
    this.removing = null;
    this.modal = "categories";
    this.error.set("");
  }
  /** Añade una fila sin guardar todavía los cambios. */
  addGroup() {
    this.rows.push({ name: "", color: "#297ab8", hidden: false, sources: [] });
  }
  /** Cuenta los proyectos afectados, incluidos los de categorías fusionadas. */
  count(r: Row) {
    return this.items.filter((p) => r.sources.includes(p.group)).length;
  }
  /** Prepara la confirmación y propone un destino para las fichas afectadas. */
  ask(r: Row) {
    this.error.set("");
    this.removing = r;
    this.destination = this.rows.find((t) => t !== r && !t.hidden) ?? null;
  }
  /** Traslada las referencias a la categoría de destino y quita la fila del borrador. */
  remove() {
    const r = this.removing;
    if (!r) return;
    if (this.count(r) && !this.destination)
      return this.error.set(
        "Activa otra categoría para trasladar los proyectos.",
      );
    this.destination?.sources.push(...r.sources);
    this.rows = this.rows.filter((t) => t !== r);
    this.removing = null;
    this.error.set("");
  }
  /** Valida los nombres y guarda categorías y proyectos juntos para evitar referencias rotas. */
  applyCategories() {
    const names = this.rows.map((r) =>
      this.groupName(r.name.trim()).toLowerCase(),
    );
    if (
      names.some(
        (n) => !n || ["todos", "favoritos", "all", "favorites"].includes(n),
      ) ||
      new Set(names).size !== names.length
    )
      return this.error.set(
        "Usa nombres distintos y no vacíos. Todos y Favoritos están reservados.",
      );
    if (!this.rows.some((r) => !r.hidden))
      return this.error.set("Deja al menos una categoría visible.");
    const categories = this.rows.map((r) => ({
      custom: r.custom || !r.sources.includes(r.name.trim()),
      name: r.name.trim(),
      color: r.color,
      hidden: r.hidden,
    }));
    const items = this.items.map((p) => ({
      ...p,
      group: this.rows.find((r) => r.sources.includes(p.group))!.name.trim(),
    }));
    this.filter = "Todos";
    this.query = "";
    return this.save(items, this.state().dark, categories);
  }

  private readonly _filter = signal("Todos");
  /** Lee el estado compartido para que Angular actualice los componentes que dependen de él. */
  get filter() {
    return this._filter();
  }
  /** Notifica el cambio a las vistas que consultan este valor. */
  set filter(value: string) {
    this._filter.set(value);
  }

  query = "";
  edit = -1;
  private readonly _modal = signal("");
  /** Lee el estado compartido para que Angular actualice los componentes que dependen de él. */
  get modal() {
    return this._modal();
  }
  /** Notifica el cambio a las vistas que consultan este valor. */
  set modal(value: string) {
    this._modal.set(value);
  }

  error = signal("");
  draft = signal<Project>({ name: "", group: "", paths: [] });
  /** Solicita la versión y los proyectos al iniciar la aplicación. */
  constructor() {
    super();
    hub("version").then((v) => this.version.set(v ?? ""));
    hub("read")
      .then((s: Library) => this.load(s))
      .catch((e: Error) =>
        this.error.set(e instanceof Error ? e.message : String(e)),
      );
  }
  /** Expone los proyectos en el orden original del archivo. */
  get items() {
    return this.state().items;
  }
  /** Filtra y ordena una copia conservando los índices originales para editar la ficha correcta. */
  get visible() {
    return this.items
      .map((p, i) => ({ p, i }))
      .filter(
        ({ p }) =>
          (!this.status || (p.status || "En desarrollo") === this.status) &&
          (this.filter === "Todos" ||
            this.filter === p.group ||
            (this.filter === "Favoritos" && p.fav)) &&
          [
            p.name,
            p.description,
            ...p.paths,
            this.groupName(p.group),
            ...p.details!.map((d) => d.tech + " " + d.label),
          ]
            .join(" ")
            .toLowerCase()
            .includes(this.query.trim().toLowerCase()),
      )
      .sort((a, b) =>
        this.order === "name"
          ? a.p.name.localeCompare(b.p.name)
          : this.order === "recent"
            ? (b.p.lastOpened ?? 0) - (a.p.lastOpened ?? 0)
            : Number(!!b.p.fav) - Number(!!a.p.fav),
      );
  }
  /** Abre el formulario con un borrador independiente. El índice -1 crea una ficha. */
  open(i = -1, mode = "edit") {
    this.edit = i;
    this.modal = mode;
    this.error.set("");
    this.draft.set(
      i < 0
        ? {
            name: "",
            group: "",
            status: "Empezando",
            paths: [""],
          }
        : structuredClone(this.items[i]),
    );
  }
  /** Abre el selector nativo y actualiza únicamente la ruta elegida. */
  async pick(j: number) {
    const dir = await hub("pick");
    if (dir)
      this.draft.update((p) => ({
        ...p,
        paths: p.paths.map((d, k) => (k === j ? dir : d)),
      }));
  }
  /** Descarta los metadatos calculados antes de guardar. Electron vuelve a detectar cada carpeta. */
  async save(
    items = this.items,
    dark = this.state().dark,
    categories = this.state().categories,
  ) {
    try {
      this.state.set(
        await hub("save", {
          dark,
          language: this.english() ? "en" : "es",
          categories,
          items: items.map(({ details, ...p }) => p),
        }),
      );
      this.modal = "";
      this.error.set("");
    } catch (e: unknown) {
      this.error.set(e instanceof Error ? e.message : String(e));
    }
  }
  /** Invierte la estrella de la ficha seleccionada sin modificar las demás. */
  favorite(i: number) {
    this.save(this.items.map((p, k) => (i === k ? { ...p, fav: !p.fav } : p)));
  }
  /** Valida y confirma el diálogo activo. Quitar una ficha nunca borra su carpeta. */
  submit() {
    if (this.modal === "categories") return this.applyCategories();
    const categories = [...this.state().categories];
    const list = [...this.items],
      p = this.draft();
    if (this.modal === "delete") list.splice(this.edit, 1);
    else {
      p.name = p.name.trim();
      if (
        !p.name ||
        p.paths.some((d) => !d) ||
        new Set(p.paths).size !== p.paths.length
      )
        return this.error.set("Escribe un nombre y elige carpetas distintas.");
      // Reutiliza el nombre original al escribir una categoría con otras mayúsculas.
      const name = p.group.trim();
      const key = name.toLowerCase();
      if (!name || ["todos", "favoritos", "all", "favorites"].includes(key))
        return this.error.set(
          "Escribe una categoría distinta de Todos y Favoritos.",
        );
      const existing = categories.find((c) => c.name.toLowerCase() === key);
      if (existing?.hidden && existing.name !== this.items[this.edit]?.group)
        return this.error.set(
          "Esta categoría está oculta. Actívala en Editar categorías.",
        );
      p.group = existing?.name ?? name;
      // Si el usuario escribe expresamente un antiguo nombre reservado, pasa a ser propio.
      if (existing && this.items[this.edit]?.group !== existing.name) {
        categories[categories.indexOf(existing)] = {
          ...existing,
          custom: true,
        };
      }
      // Guardar juntos evita que cancelar el formulario deje categorías vacías.
      if (!existing) {
        const colors = ["#5965df", "#129584", "#9956cc", "#297ab8", "#c15b35"];
        categories.push({
          name,
          custom: true,
          color: colors[categories.length % colors.length],
          hidden: false,
        });
      }
      list[this.edit < 0 ? list.length : this.edit] = p;
      this.clear();
    }
    if (
      this.groups.includes(this.filter) &&
      !list.some((p) => p.group === this.filter)
    )
      this.filter = "Todos";
    this.save(list, this.state().dark, categories);
  }
  /** Pide a Electron una acción sobre una ruta y registra la apertura si se completó. */
  async action(op: Action, i: number, j: number) {
    this.error.set("");
    try {
      const project = this.items[i];
      if (await hub(op, { i, j })) {
        this.state.update((s) => ({
          ...s,
          items: s.items.map((p) =>
            p === project ? { ...p, lastOpened: Date.now() } : p,
          ),
        }));
      }
    } catch (e: unknown) {
      this.error.set(e instanceof Error ? e.message : String(e));
    }
  }
}
