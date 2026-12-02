# Javier Galindo · Portfolio

Portfolio profesional de Javier Galindo, ingeniero de IA: experiencia, proyectos, certificaciones y diez demos interactivas que reproducen los flujos de cada proyecto **en local, sin llamar a ningún modelo ni API** (sin coste de tokens).

Sitio publicado: <https://jgalindom03.github.io/portfolio/> · Inglés en `/`, español en `/es/`.

## Stack

- [Astro 7](https://astro.build) (sitio estático) + TypeScript estricto
- Colecciones de contenido validadas con Zod (YAML)
- Demos en TypeScript cargadas bajo demanda (`import()` al abrirlas)
- Vitest (lógica de demos y librerías) · Playwright (e2e, red y accesibilidad básica)
- ESLint (incl. reglas a11y para `.astro`) · Prettier
- GitHub Actions → GitHub Pages

## Requisitos y comandos

Node.js ≥ 22.23.4 (ver `.nvmrc`).

```sh
npm ci             # instala dependencias
npm run dev        # servidor de desarrollo → http://localhost:4321/portfolio/
npm run build      # genera dist/
npm run preview    # sirve dist/
npm run verify     # formato + lint + tipos + tests + build + e2e (lo mismo que CI)
```

Por separado: `npm run lint`, `npm run check`, `npm test`, `npm run test:e2e` (necesita `npm run build` antes y `npx playwright install chromium` la primera vez), `npm run format`.

## Estructura

```
src/
  content/projects/<id>.yaml   un fichero por proyecto (inglés y español)
  content/*.yaml               experiencia, badges, cursos y tecnologías
  content.config.ts            esquemas de las colecciones
  i18n/                        locales y diccionario de textos de interfaz (EN/ES)
  lib/                         utilidades: URLs con base, carga y orden de contenido
  layouts/, components/, views/, pages/
  scripts/                     comportamiento en cliente (filtros, recorridos, lanzador de demos)
  demos/core/                  shell del diálogo, helpers de UI, lectura local de PDF/DOCX, registro
  demos/<id>/index.ts          una demo por proyecto (se detecta automáticamente)
  styles/                      tokens, base, layout, componentes y un fichero por sección
tests/e2e/                     pruebas de navegador
public/licenses/               licencias de fuentes y librerías redistribuidas
```

## Añadir un proyecto

1. Crea `src/content/projects/<id>.yaml` (copia uno existente). Campos principales:

   ```yaml
   order: 11 # posición en la rejilla (única)
   category: professional # o independent
   artwork: generic # miniatura genérica; requiere `preview`
   en:
     title: …
     summary: …
     problem: …
     approach: …
     result: …
     technologies: [Python, RAG]
     demoNote: …
     preview: [Título de la ventana, Paso A → Paso B, Nota al pie]
     walkthrough: # opcional: recorrido paso a paso
       - stage: …
         copy: …
   es:
     # los mismos campos, en español
   ```

2. `npm run build` valida el fichero: si falta un campo en algún idioma, el build falla indicando cuál.

## Añadir una demo interactiva

1. Crea `src/demos/<id>/index.ts` (mismo `id` que el proyecto) exportando por defecto un `DemoFactory` (`src/demos/core/types.ts`). El botón «Try demo» aparece solo.
2. Usa los helpers de `ui` para el marcado y `t(en, es)` para los textos; las operaciones externas se simulan con datos ficticios del propio módulo.
3. Añade `src/demos/<id>/index.test.ts` con el comportamiento clave.

Las demos no deben hacer peticiones de red: los e2e fallan si una demo contacta con cualquier host distinto del propio sitio (salvo las imágenes de Credly).

## Despliegue

Cada push a `main` ejecuta `.github/workflows/deploy.yml`: verifica todo y publica `dist/` en GitHub Pages. En el repositorio: **Settings → Pages → Source: GitHub Actions**.

## Privacidad y simulaciones

El repositorio no contiene las carpetas originales de los proyectos, configuraciones de servicios, CV en PDF, documentos privados, credenciales ni datos de entrenamiento. Los ejemplos comerciales y de soporte son ficticios; los informes del TFG son resultados seleccionados y publicados; las reconstrucciones a partir del CV se identifican en la interfaz. Los archivos que se cargan en las demos se procesan en el navegador.

## Licencias

Fuentes IBM Plex (OFL 1.1), PDF.js (Apache-2.0) y Mammoth (BSD-2-Clause): textos en `public/licenses/`, que se publican con el sitio. Marcas de emisores: `public/issuers/`.
