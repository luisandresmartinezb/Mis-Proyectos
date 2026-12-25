# Mis Proyectos · My Projects

[Español](README.md) · Angular 22 · Electron 42 · TypeScript 6

Keep frontend and API folders together, check the current Git branch and open an editor or terminal for each folder. The library stays on your computer. Select **English** in the sidebar to switch from Spanish. The app remembers your choice.

![Dark theme with sample projects](docs/dark.png)

## Install on Windows x64

Open `Mis-Proyectos-1.0.0-Windows.exe`. The installer is unsigned. You can run the app without installing Node.js.

| 1. Choose who can use the app and click **Siguiente**. | 2. Choose the destination folder and click **Instalar**. |
| --- | --- |
| ![Installation scope](docs/instalacion/usuarios.png) | ![Destination folder](docs/instalacion/destino.png) |

| 3. Wait for the installation to finish. | 4. Keep **Ejecutar Mis Proyectos** selected and click **Terminar**. |
| --- | --- |
| ![Installation progress](docs/instalacion/progreso.png) | ![Installation complete](docs/instalacion/finalizar.png) |

### First launch

Click **Nuevo proyecto** to create your first project. The installer and empty library screenshots show a development build. The sidebar now shows only your own categories with projects. In a new library, type your first category in the project form.

![Empty library in dark mode](docs/instalacion/biblioteca.png)

## Run from source

Tested on Windows x64 with Node.js 26.15.1 and npm 11.7.0. Electron downloads on first launch.

```bash
npm ci
npm test
npm start
```

Use `npm run build` for the interface or `npm run dist` for a local package. Windows builds are unsigned. The packaged executable was tested on Windows. The screenshots show a Windows upgrade. A clean install, macOS and Linux remain unverified.

## Everyday use

Press **Ctrl+N** to add a project. Type a new category or choose an existing one. Saving the project also saves the category. Use **Add folder** to group related directories. Search with **Ctrl+F**, filter by status and sort by last opened. New projects default to **Getting started**. Older entries without a status remain **In development**. Refresh after changing branches. **Run** offers npm start first, then npm run dev. Review the script and run only trusted projects. Static sites can open directly.

**Export** saves your library, including local paths and descriptions. Keep the backup private. **Import** replaces your library after confirmation. Source files and editor settings are separate. Removing a card keeps the original files.

Luis Andres Martinez Berraquero
