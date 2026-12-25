export type Category = {
  custom?: boolean;
  name: string;
  color: string;
  hidden: boolean;
};
export type Row = Category & { sources: string[] };
export type Project = {
  name: string;
  group: string;
  paths: string[];
  description?: string;
  status?: string;
  lastOpened?: number;
  fav?: boolean;
  details?: {
    branch?: string;
    github?: boolean;
    script?: string;
    tech: string;
    label: string;
    ide: string;
    exists: boolean;
    start: string;
    html: boolean;
  }[];
};

export type Library = {
  items: Project[];
  dark: boolean;
  categories: Category[];
  language?: "es" | "en";
};
export type Action =
  "run" | "folder" | "configure" | "editor" | "code" | "terminal" | "github";
