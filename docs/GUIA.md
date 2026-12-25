# Guía para mantener Mis Proyectos

## Por dónde empezar

| Si quieres cambiar… | Abre este archivo |
| --- | --- |
| La pantalla principal o el buscador | `src/app.html` |
| Los atajos de teclado | `src/app.ts` |
| La barra lateral o la ayuda | `src/components/Sidebar.html` |
| Una ficha o sus botones | `src/components/ProjectCard.html` |
| Los formularios y las categorías | `src/components/ProjectDialog.html` |
| Los estilos de ambos temas | `src/style.css` |
| Los datos de cada proyecto | `src/core/models.ts` |
| Los filtros y el guardado | `src/core/library.service.ts` |
| La traducción inglesa | `src/i18n/en.ts` |
| La detección de rama y tecnología | `electron/metadata.cjs` |
| La selección de editor | `electron/editors.cjs` |
| La apertura de programas | `electron/actions.cjs` |
| Las copias y la validación | `electron/storage.cjs` |

## Sigue el recorrido de una edición

1. El botón del lápiz en ProjectCard llama a `vm.open(i)`. La variable `vm` es el servicio compartido LibraryService, que Angular inyecta en cada componente.
2. `open()` copia el proyecto en `draft`. Mientras escribes solo cambias ese borrador. Al cancelar, el original se mantiene.
3. `submit()` comprueba el nombre y las rutas. `save()` elimina los detalles calculados de las carpetas antes de enviar el estado.
4. `src/core/desktop.ts` define las operaciones disponibles. `electron/preload.cjs` las envía por el canal hub. `electron/main.cjs` comprueba la ventana de origen y elige qué operación realizar.
5. `saveLibrary()` valida los datos, copia el archivo anterior y escribe el nuevo. `info()` vuelve a calcular editor, rama y comando.
6. La señal `state` actualiza las fichas. El filtro conserva el índice original incluso si ordenas los proyectos por nombre.

## Añadir una traducción

En una plantilla escribe `{{ vm.t('Notas') }}`. En el objeto de `src/i18n/en.ts` añade `"Notas": "Notes",`. La función `t()` de `language.ts` devuelve el texto español si falta la traducción. Conserva los nombres de proyectos y los valores internos de estado tal como se guardan. Los diálogos nativos usan `tr(es, en)` en Electron.

## Compilación

Edita las plantillas HTML originales. `build.cjs` expande los iconos de Lucide como `#FolderOpen#`, crea las plantillas temporales, ejecuta el compilador de Angular y empaqueta con esbuild. Los archivos `*.generated.html`, `compiled/` y `dist/` se regeneran. Reinicia con `npm start` después de modificar el código.

## Antes de publicar cambios

Ejecuta `npm test` y `npm run build`. En una biblioteca de prueba crea una ficha con dos carpetas, cambia de idioma, edita tras filtrar, reinicia y verifica que se conservan los cambios. Exporta una copia, quita una ficha de prueba e importa la copia para verificar la recuperación.
