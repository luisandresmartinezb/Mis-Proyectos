# Mis Proyectos

[English](README.en.md) · [Guía del código](docs/GUIA.md) · [Historial de versiones](CHANGELOG.md)

**Gestor de proyectos de desarrollo para Windows · Versión 1.0.0**

Mis Proyectos reúne en una ficha las carpetas que utilizas para trabajar en un mismo proyecto. Desde ahí puedes consultar la rama de Git, abrir el editor o iniciar una terminal en la carpeta que elijas.

La aplicación guarda la biblioteca en tu equipo. Puedes usarla en español o en inglés y elegir entre tema claro y oscuro.

## Cómo añadir tu primer proyecto

1. Pulsa **Nuevo proyecto** o utiliza **Ctrl+N**.
2. Escribe el nombre del proyecto y la categoría que quieras crear. Si ya tienes categorías, puedes elegir una de la lista.
3. Selecciona la carpeta del código. Si trabajas con varias, pulsa **Otra carpeta** para agruparlas en la misma ficha.
4. Añade una descripción si lo deseas, elige el estado y pulsa **Guardar**.

La categoría aparecerá en el lateral al guardar. Las fichas nuevas empiezan en **Empezando** y puedes cambiar su estado en cualquier momento.

## Trabajo diario

- **Buscar y organizar.** Usa **Ctrl+F** para buscar por nombre, descripción, ruta o tecnología. Filtra por estado, marca favoritos u ordena por última apertura.
- **Abrir el código.** Elige el editor sugerido o configura su ubicación con el engranaje. También puedes abrir la carpeta en el explorador o en una terminal.
- **Consultar Git.** Pulsa **Actualizar** tras cambiar de rama. Si la aplicación reconoce un remoto de GitHub en `origin`, puedes abrir el repositorio desde la ficha.
- **Ejecutar.** La aplicación propone `npm start` o, si falta el script `start`, `npm run dev`. Revisa el comando antes de aceptarlo y ejecuta solo proyectos de confianza.

## Instalación en Windows x64

Abre `Mis-Proyectos-1.0.0-Windows.exe` y sigue el asistente. El instalador se distribuye sin firma digital. Para usar la aplicación no necesitas instalar Node.js.

<details>
<summary>Ver la instalación paso a paso y la primera apertura</summary>

Estas capturas corresponden a una compilación de desarrollo. En la versión 1.0.0, la barra lateral empieza sin categorías predeterminadas.

| 1. Elige quién podrá usar la aplicación y pulsa **Siguiente**. | 2. Elige la carpeta de destino y pulsa **Instalar**. |
| --- | --- |
| ![Opciones de instalación](docs/instalacion/usuarios.png) | ![Carpeta de destino](docs/instalacion/destino.png) |

| 3. Espera a que termine la instalación. | 4. Deja marcada la opción **Ejecutar Mis Proyectos** y pulsa **Terminar**. |
| --- | --- |
| ![Progreso de instalación](docs/instalacion/progreso.png) | ![Instalación completada](docs/instalacion/finalizar.png) |

![Biblioteca vacía antes de añadir el primer proyecto](docs/instalacion/biblioteca.png)

</details>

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

## Datos y copias

La biblioteca se guarda en `proyectos.json` dentro de la carpeta de datos de usuario de Electron. Los editores se configuran en `editores.json`. Quitar una ficha conserva sus archivos. El idioma inicial es español y la última selección se recuerda.

**Exportar** guarda la biblioteca con las rutas locales, las preferencias y las descripciones. El código de los proyectos y la configuración de los editores permanecen en el equipo. Evita publicar esa copia. **Importar** valida el JSON y solicita confirmación para sustituir la biblioteca. Si cambias de equipo, edita las rutas que ya no existan.

La aplicación admite fichas antiguas sin descripción ni estado. Al guardar conserva la versión previa en `.bak`. Si el archivo principal está dañado y la copia es válida, recupera la copia y conserva el original con extensión `.invalid`.

## Compatibilidad

El ejecutable se ha probado en Windows x64. Quedan pendientes las pruebas de instalación limpia y la validación en macOS y Linux.

**Autor** · Luis Andrés Martínez Berraquero
