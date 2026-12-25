# Mis Proyectos

[Español](README.md) · [Code guide in Spanish](docs/GUIA.md) · [Changelog in Spanish](CHANGELOG.md)

**Desktop project manager for Windows · Version 1.0.0**

Group related folders in a single project card. Check the current Git branch, open your editor or start a terminal in the folder you choose. Your library stays on your computer.

Select **English** in the sidebar to switch from Spanish. The app remembers your language and theme.

## Add your first project

1. Click **New project** or press **Ctrl+N**.
2. Enter a project name. Type a new category or choose one you have already saved.
3. Select a folder. Use **Add folder** to keep related directories together.
4. Add an optional description, choose a status and click **Save**.

The category appears in the sidebar when you save. New projects start with **Getting started**.

## Everyday use

- Search by name, description, path or technology with **Ctrl+F**. Filter by status, mark favorites or sort by last opened.
- Open the suggested editor, file manager or terminal. Use the gear button to configure the editor.
- Refresh after switching branches. Open GitHub from the card when the app recognizes a GitHub remote named `origin`.
- **Run** offers `npm start` or, if there is no start script, `npm run dev`. Review the command and only run trusted projects.

## Install on Windows x64

Open `Mis-Proyectos-1.0.0-Windows.exe` and follow the wizard. The installer is unsigned. You can use the app without installing Node.js.

<details>
<summary>View installation steps and first launch</summary>

These screenshots show a development build. Version 1.0.0 starts without preset categories.

| 1. Choose who can use the app and click **Siguiente**. | 2. Choose the destination folder and click **Instalar**. |
| --- | --- |
| ![Installation scope](docs/instalacion/usuarios.png) | ![Destination folder](docs/instalacion/destino.png) |

| 3. Wait for the installation to finish. | 4. Keep **Ejecutar Mis Proyectos** selected and click **Terminar**. |
| --- | --- |
| ![Installation progress](docs/instalacion/progreso.png) | ![Installation complete](docs/instalacion/finalizar.png) |

![Empty library before adding a project](docs/instalacion/biblioteca.png)

</details>

## Run from source

Tested on Windows x64 with Node.js 26.15.1 and npm 11.7.0. Electron downloads on first launch.

```bash
npm ci
npm test
npm start
```

Use `npm run build` for the interface or `npm run dist` for a local package. Windows builds are unsigned. The packaged executable was tested on Windows. A clean install, macOS and Linux remain unverified.

## Local data and backups

**Export** saves your library, including local paths and descriptions. Keep the backup private. **Import** replaces your library after confirmation. Source files and editor settings are separate. Removing a card keeps the original files.

Luis Andrés Martínez Berraquero
