# Matías Parente — Portfolio & Estudio de Contenido

Aplicación web en **React + Vite + TypeScript + Tailwind CSS + Framer Motion + Supabase** pensada para gestionar múltiples clientes de redes sociales (Instagram, YouTube, TikTok) con un editor rápido tipo Canva / Photoshop-lite.

## Qué incluye

- **Página principal (`/`)**: presentación de **Matías Parente** (*Community Manager — Edición y creación de contenido*), animaciones fluidas, filtros por formato y carrusel dinámico con los diseños publicados.
- **Acceso privado (`/login`)**: conectado a **Supabase Auth** (si no configurás `.env`, funciona en modo local).
- **Estudio de edición (`/studio`)**:
  - **Múltiples imágenes** simultáneas en el lienzo (subida por arrastrar/soltar o selector múltiple + galería de fotos cargadas).
  - **Editor interactivo tipo Canva**: clic para seleccionar, **Shift+clic** (o checkboxes en Capas) para multi-selección, arrastrar para mover, tiradores en las esquinas para escalar, tirador superior para rotar, doble clic en textos para editar en línea, **Deshacer/Rehacer (`Ctrl+Z` / `Ctrl+Shift+Z`)**, duplicar (`Ctrl+D`), borrar (`Supr`) y mover con flechas.
  - **Orden de capas (z-index)**: traer al frente, enviar al fondo, subir/bajar capa, ocultar y bloquear.
  - **Recortar imagen**: modal interactivo con proporción libre o rápida (`1:1`, `4:5`, `9:16`, `16:9`, `4:3`).
  - **Quitar fondo inteligente**: detección automática desde bordes, modo fondo claro/oscuro, **cuentagotas por clic**, tolerancia, suavizado de borde y vista previa con damero transparente.
  - **Formas, stickers y líneas**: rectángulo, redondeado, círculo, triángulo, arco, estrella, rombo, hexágono, orgánico; 10 stickers vectoriales (sin emojis) y 5 estilos de línea/flecha.
  - **Relleno de imagen dentro de formas, textos y multi-selección (máscara compartida)**: reemplazá el fondo de un rectángulo/círculo/texto por una imagen, o seleccioná varios elementos a la vez para que **todos compartan la misma imagen de fondo**.
  - **Tipografía completa**: 12 fuentes de Google Fonts (`Bricolage Grotesque`, `Plus Jakarta Sans`, `Fraunces`, `Bebas Neue`, `Playfair Display`, `Oswald`, `Space Grotesk`, `Montserrat`, `DM Sans`, `Syne`, `Caveat`, `JetBrains Mono`), negrita, cursiva, subrayado, mayúsculas, alineación, espaciado, interlineado, fondo pill, contorno y sombra.
  - **8 estructuras distintas** (Editorial Revista, Máscara Triple, Collage Polaroid, Poster Dos Tonos, Portada Viral, Tríptico Catálogo, Cita & Tip, Blur Cinemático) listas para comparar y descargar en lote (**ZIP**) o individual (**PNG/JPG/WEBP**).
  - **Asistente IA + reglas aprendidas**: entiende instrucciones sobre fondo, colores, fuentes, negrita/cursiva, agregar formas/stickers/líneas/textos, genera copy + hashtags y guarda tus mejores recetas por cliente o globales.

## Cómo correrlo en local

```bash
npm.cmd install
npm.cmd run dev
```

## Supabase (Base de datos, Auth, Storage y Edge Function IA)

1. Esquema completo y políticas RLS en [`supabase/schema.sql`](supabase/schema.sql).
2. Edge Function de IA en [`supabase/functions/ai-assistant/index.ts`](supabase/functions/ai-assistant/index.ts). Para activarla con Gemini u OpenAI desde Supabase:
   ```bash
   npx supabase login
   npx supabase functions deploy ai-assistant --project-ref sejahwpkomgybelqzdps
   npx supabase secrets set GEMINI_API_KEY=tu-clave --project-ref sejahwpkomgybelqzdps
   ```
   *(Mientras no cargues la API key en Secrets, la Edge Function responde con fallback automático al intérprete local para que la app siga andando sin errores.)*
