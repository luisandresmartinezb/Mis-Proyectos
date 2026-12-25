import { Sidebar } from "./components/Sidebar";
import { ProjectCard } from "./components/ProjectCard";
import { ProjectDialog } from "./components/ProjectDialog";
import { Component, inject, HostListener } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { LibraryService } from "./core/library.service";
@Component({
  selector: "hub-app",
  templateUrl: "./app.generated.html",
  imports: [Sidebar, ProjectCard, ProjectDialog],
})
class App {
  readonly vm = inject(LibraryService);
  /** Gestiona los atajos de búsqueda, creación y cierre de formularios. */
  @HostListener("document:keydown", ["$event"])
  shortcuts(event: KeyboardEvent) {
    if (document.querySelector("dialog[open]")) return;
    if (event.key === "Escape") {
      this.vm.modal = "";
      this.vm.error.set("");
      this.vm.notice.set("");
    }
    if (this.vm.modal || !(event.ctrlKey || event.metaKey)) return;
    if (event.key === "f") {
      event.preventDefault();
      document.getElementById("search")?.focus();
    }
    if (event.key === "n") {
      event.preventDefault();
      this.vm.open();
    }
  }
}
bootstrapApplication(App);
