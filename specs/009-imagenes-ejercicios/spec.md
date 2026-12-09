# Especificación: Feature 009 — Imágenes Demostrativas en Ejercicios

## Propósito
Permitir que el profesor adjunte una imagen demostrativa a cada ejercicio de su catálogo (mediante subida de archivo a Supabase Storage con paridad en modo Mock, o enlace URL) y que dicha imagen se visualice en el catálogo de ejercicios, el constructor de rutinas y la planilla interactiva del alumno.

## Requisitos Funcionales (Sintaxis EARS)

- **REQ-IMG-001 (Esquema y Storage):** El sistema almacenará el campo opcional `url_imagen` (`TEXT`) en `public.ejercicios` y provisionará el bucket `ejercicios-imagenes` en Supabase Storage (límite 5 MB, MIME `image/jpeg`, `image/png`, `image/webp`, `image/gif`) con políticas RLS de lectura pública y escritura (`INSERT`/`UPDATE`/`DELETE`) exclusiva para usuarios autenticados con rol `profesor`.
- **REQ-IMG-002 (Validación de Archivo y URL):** Cuando el profesor seleccione un archivo de imagen o ingrese una URL manual, el sistema validará que el archivo sea una imagen permitida (≤ 5 MB) o que la URL utilice protocolo seguro (`https://`, `http://` o `data:image/*`), rechazando cualquier otro formato o esquema inseguro (`javascript:`, `data:text/html`).
- **REQ-IMG-003 (Paridad Dual Upload Mock/Supabase):** Cuando el profesor suba un archivo desde el formulario de ejercicio, `ejerciciosService.uploadEjercicioImage(file)` delegará al proveedor activo (`supabaseAdapter` vía `storage.from('ejercicios-imagenes').upload(..., { upsert: true })` o `mockAdapter` vía Data URL), devolviendo el mismo contrato `{ ok, url, path }`.
- **REQ-IMG-004 (Gestión en Formulario de Ejercicio):** En `EjercicioFormModal`, el profesor podrá subir una imagen desde su dispositivo, pegar una URL externa, previsualizar la miniatura en tiempo real y eliminar la imagen antes de guardar.
- **REQ-IMG-005 (Visualización en Catálogo del Profesor):** En `EjercicioCard` (`/profesor/ejercicios`), si el ejercicio tiene `url_imagen`, se mostrará la miniatura demostrativa y al tocarla se abrirá un modal de vista ampliada.
- **REQ-IMG-006 (Visualización en Constructor de Rutinas):** En `CatalogoItemRow` y `RutinaEjercicioItem` (`/profesor/rutinas`), si el ejercicio tiene `url_imagen`, se mostrará una miniatura compacta de referencia.
- **REQ-IMG-007 (Visualización en Planilla del Alumno):** En la tarjeta de ejercicio de la planilla del alumno (`/alumno/rutinas`), si el ejercicio tiene `url_imagen`, se mostrará la imagen demostrativa con botón/acción para ampliarla en un modal de técnica sin perder el progreso local de series.
