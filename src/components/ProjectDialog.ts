import { Component, inject } from "@angular/core";

import { LibraryService } from "../core/library.service";

@Component({
  selector: "hub-projectdialog",
  templateUrl: "./ProjectDialog.generated.html",
  imports: [],
})
export class ProjectDialog {
  readonly vm = inject(LibraryService);
}
