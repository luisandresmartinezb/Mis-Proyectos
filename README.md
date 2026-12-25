# Mis Proyectos

[English](README.en.md) · [Guía del código](docs/GUIA.md) · [Cambios](CHANGELOG.md)

Aplicación de escritorio para tener a mano tus proyectos de desarrollo. Reúne la web y la API en una ficha, consulta la rama de cada carpeta y abre el editor o la terminal desde el mismo lugar.

**Angular 22 · Electron 42 · TypeScript 6 · Español e inglés · Versión 1.0.0**

![Biblioteca con proyectos de ejemplo en Windows](docs/biblioteca.png)

## Instalación en Windows x64

Abre `Mis-Proyectos-1.0.0-Windows.exe`. El instalador no tiene firma digital. Para usar la aplicación no necesitas instalar Node.js.

| 1. Elige quién podrá usar la aplicación y pulsa **Siguiente**. | 2. Elige la carpeta de destino y pulsa **Instalar**. |
| --- | --- |
| ![Opciones de instalación](docs/instalacion/usuarios.png) | ![Carpeta de destino](docs/instalacion/destino.png) |

| 3. Espera a que termine la instalación. | 4. Deja marcada la opción **Ejecutar Mis Proyectos** y pulsa **Terminar**. |
| --- | --- |
| ![Progreso de instalación](docs/instalacion/progreso.png) | ![Instalación completada](docs/instalacion/finalizar.png) |

### Primera apertura

Pulsa **Nuevo proyecto** para crear tu primera ficha. Las capturas del asistente y de la biblioteca vacía se tomaron durante el desarrollo. En la versión pública el lateral solo muestra tus categorías con proyectos. Si empiezas con una biblioteca nueva, escribe tu primera categoría en el formulario.

![Biblioteca vacía en modo oscuro](docs/instalacion/biblioteca.png)

## Ejecución desde el código fuente

Entorno utilizado en Windows con Node.js 26.15.1 y npm 11.7.0.

```bash
npm ci
npm start
```

La primera ejecución necesita conexión para descargar Electron. Para probar, compilar o generar el instalador local usa los siguientes comandos.

| Comando | Resultado |
| --- | --- |
| `npm test` | Ejecuta las pruebas de editores, metadatos y almacenamiento. |
| `npm run build` | Compila Angular y crea la interfaz de `dist/`. |
| `npm run dist` | Genera el paquete del sistema actual en `release/` sin publicarlo. |

## Un ejemplo de uso

1. Pulsa **Nuevo proyecto** y escribe «Tienda online». Selecciona la carpeta de la web y añade la API con **Otra carpeta**.
2. Escribe una categoría nueva o elige una sugerencia. Se guardará con la ficha. Añade descripción y estado. Marca la estrella para destacar la ficha.
3. Abre cada carpeta en su editor, en el explorador o en una terminal. El engranaje permite indicar la ubicación del editor.
4. Si hay un script `start`, **Ejecutar** propone `npm start`. En su ausencia busca `dev` y propone `npm run dev`. Revisa la confirmación y ejecuta únicamente proyectos de confianza. Cierra la terminal para detener el servidor. Para HTML estático abre `index.html`.
5. Si cambias de rama fuera de la aplicación, pulsa **Actualizar**. La detección lee `.git/HEAD` y reconoce el remoto `origin` de GitHub en formatos HTTPS y SSH habituales. Los worktrees con un archivo `.git` quedan fuera de esta detección.

Busca por nombre, descripción, ruta o tecnología. Filtra por estado y ordena por favoritos, nombre o última apertura. Las fichas nuevas empiezan en **Empezando**. Los estados disponibles son Empezando, En desarrollo, En pruebas, En revisión, Pausado, Terminado, Publicado, En mantenimiento y Archivado. Las fichas antiguas sin estado siguen en **En desarrollo**. Usa **Ctrl+F** para buscar, **Ctrl+N** para crear y **Esc** para cerrar un formulario.

![Interfaz en inglés y modo oscuro](docs/dark.png)

## Datos y copias

La biblioteca se guarda en `proyectos.json` dentro de la carpeta de datos de usuario de Electron. Los editores se configuran en `editores.json`. Quitar una ficha conserva sus archivos. El idioma inicial es español y la última selección se recuerda.

**Exportar** guarda la biblioteca con las rutas locales, las preferencias y las descripciones. El código de los proyectos y la configuración de los editores permanecen en el equipo. Evita publicar esa copia. **Importar** valida el JSON y solicita confirmación para sustituir la biblioteca. Si cambias de equipo, edita las rutas que ya no existan.

La aplicación admite fichas antiguas sin descripción ni estado. Al guardar conserva la versión previa en `.bak`. Si el archivo principal está dañado y la copia es válida, recupera la copia y conserva el original con extensión `.invalid`.

## Alcance de las pruebas

Ejecutable empaquetado probado en Windows x64 con datos de ejemplo. Las capturas muestran una actualización en Windows. Queda pendiente validar una instalación limpia, macOS y Linux. Los editores y npm requieren una instalación local independiente.

Autor · Luis Andres Martinez Berraquero
