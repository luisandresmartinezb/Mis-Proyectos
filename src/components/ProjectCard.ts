import { Component, inject, Input } from "@angular/core";
import { DatePipe } from "@angular/common";
import { LibraryService } from "../core/library.service";
import type { Project } from "../core/models";
@Component({
  selector: "hub-projectcard",
  templateUrl: "./ProjectCard.generated.html",
  imports: [DatePipe],
})
export class ProjectCard {
  readonly vm = inject(LibraryService);
  @Input({ required: true }) p!: Project;
  @Input({ required: true }) i!: number;
}
