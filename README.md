# StudentsPlace — prototipo independiente

## Qué incluye
- Diseño responsive moderno.
- Inicio, alojamientos, detalle de alojamiento, estudiantes, publicar, registro, inicio de sesión, cuenta y contacto.
- Filtros de búsqueda por ciudad/palabra, tipo, precio máximo y disponibilidad.
- Perfiles y anuncios de demostración.
- Formularios y persistencia local en el navegador mediante `localStorage`.

## Cómo probarlo
1. Descomprime la carpeta.
2. Abre `index.html` en Chrome o Firefox.
3. Para probar registro, crea una cuenta de demostración.
4. Completa el perfil desde «Mi cuenta» y publica un anuncio.
5. Prueba los filtros en Alojamientos.

## Importante: prototipo frente a plataforma real
Esta entrega es un prototipo front-end. Los usuarios, perfiles y anuncios se guardan solo en el navegador donde se crean. No existe todavía una base de datos compartida, autenticación segura, carga real de imágenes, chat entre usuarios ni moderación. No introduzcas contraseñas reales ni datos personales sensibles.

Para convertirlo en una plataforma multiusuario real:
1. Crear un proyecto en Supabase.
2. Activar Supabase Auth (registro, inicio de sesión y recuperación de contraseña).
3. Crear las tablas `profiles`, `listings` y `messages`.
4. Configurar Row Level Security (RLS) para que cada usuario solo edite sus propios datos.
5. Añadir Supabase Storage para fotografías.
6. Conectar el front-end mediante la librería oficial `@supabase/supabase-js`.
7. Publicar en GitHub Pages o Netlify. Las claves públicas anon/publishable pueden estar en el front-end si RLS está correctamente configurado; nunca publicar la `service_role` key.

## Publicación gratuita
- Sube el contenido de esta carpeta a un repositorio GitHub.
- En Settings → Pages → Deploy from a branch, elige `main` y `/ (root)`.
- GitHub Pages publicará el sitio estático. Para funciones de servidor/base de datos usa Supabase u otro backend.

## Estructura
- `index.html` y demás `.html`: puntos de entrada de cada página.
- `styles.css`: diseño visual.
- `app.js`: navegación, renderizado y lógica de demostración.
- `supabase-schema.sql`: esquema inicial de base de datos (requiere revisión antes de producción).
