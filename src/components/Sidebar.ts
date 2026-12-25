import { Component, inject } from "@angular/core";

import { LibraryService } from "../core/library.service";

@Component({
  selector: "hub-sidebar",
  templateUrl: "./Sidebar.generated.html",
  imports: [],
})
export class Sidebar {
  readonly vm = inject(LibraryService);
}
