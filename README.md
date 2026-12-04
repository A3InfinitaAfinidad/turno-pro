# TurnoPro

Aplicación web en React para gestionar los turnos rotativos de Itzel Miranda.

## Stack

- React con Vite
- TailwindCSS
- Supabase Auth + PostgreSQL + RLS
- Correo backend mediante Supabase Edge Functions + proveedor gratuito

## Desarrollo local

```bash
npm install
npm run dev
```

La app funciona con persistencia local y seed de desarrollo si Supabase no está configurado. Para activar autenticación y persistencia remota, copia `.env.example` a `.env` y completa `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.

Para ejecutar las verificaciones de la aplicación:

```bash
npm run lint
npm run test
npm run build
```

Antes de migrar datos o cambiar el backend, entra en `Configuración` y utiliza `Exportar mis datos` para descargar un respaldo JSON del estado cargado.

El seed personalizado de Itzel se carga únicamente durante el desarrollo local. En una build de producción, una cuenta sin datos inicia con un estado vacío.

## Supabase

1. Crea un proyecto Supabase para desarrollo.
2. Ejecuta `supabase db push` desde el repositorio, o aplica las migraciones `supabase/migrations/20261203000000_init_schema.sql` y `supabase/migrations/20261203000200_schedule_imports.sql` en el SQL Editor.
3. Configura `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en `.env`.
4. Abre la aplicación y crea una cuenta desde la pantalla de acceso.
5. Valida las políticas RLS con `supabase/tests/rls.test.sql` en un proyecto de prueba.

Los datos de ejemplo viven únicamente en `src/dev/seedData.js`; no se insertan automáticamente en cuentas reales.

## Fase 1 incluida

- Pantalla principal con turno activo o próximo turno y countdown
- Calendario mensual con turnos, sábados, domingos y compensatorios
- Registro y edición de bloques de turno
- Vacaciones con recordatorios escalonados
- Recordatorios personales
- Panel de avisos con centro interno y correo backend
- Importación local de horarios con lectura de PDF, OCR para imágenes y revisión previa

## Verificación

```bash
npm run lint
npm run test
npm run build
```

### Importación gratuita de PDF e imagen

La importación principal funciona en el navegador sin Anthropic ni otra API de pago:

- Los PDFs con texto se leen con `pdf.js`.
- Los PDFs escaneados se convierten en imágenes y se reconocen con `Tesseract.js` en español.
- Las fotos y capturas también se reconocen con `Tesseract.js` en español.
- Si el OCR no es confiable, se puede pegar o escribir el texto del horario e indicar el año.
- Los períodos pasan por una pantalla de revisión antes de entrar a la agenda.
- El archivo no se sube cuando se usa el lector local.

Cuando un período tiene domingo trabajado, TurnoPro marca el sábado como libre y permite registrar varios días compensatorios entre semana. Para los horarios BG 2027 se reconocen las anotaciones del 21/29 de enero, 22/29 de marzo y 23/29 de junio.

La Edge Function `process-schedule-import` queda disponible como integración futura, pero no es necesaria para probar ni usar la importación local.
