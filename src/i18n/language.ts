import { signal } from "@angular/core";
import { translations } from "./en";
export class Language {
  english = signal(false);
  /** Traduce el texto al inglés. Si falta una traducción mantiene el original en español. */
  t(text: string) {
    return this.english() ? (translations[text] ?? text) : text;
  }
  /** Las categorías son nombres de usuario y se conservan en ambos idiomas. */
  groupName(name: string) {
    return name;
  }
  /** Proporciona un título temporal para una categoría todavía sin nombre. */
  unnamed() {
    return this.t("Sin nombre");
  }
  /** Sincroniza el idioma visible, el título y el atributo de accesibilidad del documento. */
  updateLanguage(en: boolean) {
    this.english.set(en);
    document.documentElement.lang = en ? "en" : "es";
    document.title = this.t("Mis Proyectos");
  }
}
