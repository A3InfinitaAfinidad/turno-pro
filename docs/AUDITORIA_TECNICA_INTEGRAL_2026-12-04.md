# Auditoría técnica integral de TurnoPro

**Fecha de auditoría:** 4 de diciembre de 2026
**Repositorio auditado:** `C:\Users\aizpr\turno-pro\`
**Método:** revisión estática del código, configuración, modelo de datos, ejecución local y verificación visual de la aplicación en navegador.

> **Alcance y criterio.** Este informe describe el estado observado del repositorio y no convierte una implementación parcial en una garantía de producción. Las conclusiones están separadas entre evidencia confirmada, estado parcial y aspectos **NO VERIFICADOS**. El árbol de trabajo tenía cambios locales y archivos no rastreados durante la auditoría; por ello, el informe evalúa el estado actual del directorio, no un commit limpio.

## 1. Resumen ejecutivo

TurnoPro es una aplicación web para que una colaboradora con horarios rotativos consulte, registre y organice sus bloques laborales de dos semanas, días libres, descansos compensatorios, vacaciones y recordatorios. El público actual es una persona colaboradora, particularmente Itzel Miranda; el modelo de datos ya apunta a usuarios y organizaciones para una futura versión multiempresa.

La aplicación ya supera la etapa de maqueta: tiene autenticación con Supabase, persistencia remota PostgreSQL con RLS, persistencia local de respaldo, calendario, edición de períodos, vacaciones, recordatorios, importación local de PDF/imagen/texto y envío manual de correos con EmailJS. Las pruebas automatizadas actuales pasan y el build de producción se genera correctamente.

**Nivel de madurez:** MVP funcional / beta privada.
**No es todavía producción:** faltan avisos automáticos programados, recuperación de contraseña completa, pruebas E2E, validación real entre dos cuentas, observabilidad, control de despliegue y cierre de varios riesgos de accesibilidad, rendimiento y operación.

**Puntuación general de auditoría: 68/100.** Es una puntuación de preparación técnica actual, no una medición comercial ni una certificación de seguridad.

### Hallazgos de mayor impacto

1. **Los avisos de correo son manuales.** La pantalla permite redactar y enviar un aviso, pero no existe un scheduler que envíe automáticamente el próximo turno, un descanso o vacaciones.
2. **La recuperación de contraseña está incompleta.** Se solicita el correo de recuperación, pero no existe en la interfaz una pantalla que establezca la nueva contraseña después del enlace.
3. **La importación local funciona como lector y revisión, pero el flujo de IA/Supabase está separado.** Existe una Edge Function desplegable para visión y una tabla `import_jobs`, pero la interfaz principal usa `pdfjs-dist`/Tesseract local.
4. **El bundle inicial es pesado.** Vite reporta un JS principal de aproximadamente 1.1 MB y un worker PDF de aproximadamente 1.27 MB; no hay code splitting evidente para cargar OCR/PDF solo cuando se importa.
5. **La lógica de horarios 2027 de Itzel está configurada como defaults conocidos.** Esto resuelve el caso actual, pero debe convertirse en configuración/versionado si el producto evoluciona a otras colaboradoras o empresas.

## 2. Tecnologías utilizadas

### Frontend

| Área | Evidencia detectada | Estado |
|---|---|---|
| Framework | React `^19.2.6` y React DOM | Confirmado |
| Build/dev server | Vite `^8.0.12` (ejecución observada con Vite `8.0.14`) | Confirmado |
| Estilos | TailwindCSS `^4.3.0`, `@tailwindcss/vite`, variables CSS y estilos inline en algunos módulos | Confirmado |
| UI | `lucide-react`, componentes propios en `src/components/UI/` | Confirmado |
| Fechas | `date-fns` | Confirmado |
| Validación | `zod` y validadores propios | Confirmado |
| Lectura documental | `pdfjs-dist`, `tesseract.js` | Confirmado |
| Correo | `@emailjs/browser` | Confirmado |

### Backend y datos

- Supabase Auth para sesiones, registro, inicio de sesión, enlace mágico y solicitud de recuperación.
- Supabase PostgreSQL como persistencia remota.
- Row Level Security (RLS) en las tablas de usuario.
- Supabase Storage privado para el diseño de importaciones remotas.
- Edge Function `process-schedule-import` para una ruta de visión basada en Anthropic. La función existe en el repositorio, pero la interfaz de importación actual usa lectura local gratuita y no depende de ella.
- Fallback local mediante `localStorage` cuando Supabase no está configurado.

### Infraestructura y configuración

Se detectaron `.env.example`, `.gitignore`, configuración de Vite/Tailwind y migraciones Supabase. `.gitignore` excluye `.env` y mantiene `.env.example`; esto es correcto para no versionar claves. La clave pública de Supabase y las credenciales públicas de EmailJS se consumen desde `import.meta.env`; no debe colocarse en el frontend ninguna clave `service_role`, contraseña o secreto de servidor.

**NO VERIFICADO:** hosting productivo, CI/CD, dominio, HTTPS, CSP, HSTS, backups, política de retención y monitoreo. El hecho de que el proyecto local compile no prueba esos controles.

## 3. Estructura del proyecto

Árbol simplificado observado:

```text
turno-pro/
├─ package.json
├─ vite.config.* / eslint.config.js / tailwind.config.js
├─ .env.example / .gitignore
├─ README.md
├─ docs/
│  └─ DECISIONES.md
├─ src/
│  ├─ App.jsx
│  ├─ index.css / colors.css
│  ├─ components/
│  │  ├─ AuthGate.jsx / AuthScreen.jsx
│  │  ├─ Dashboard.jsx
│  │  ├─ CalendarMonth.jsx
│  │  ├─ ShiftBlockForm.jsx
│  │  ├─ ScheduleImportPanel.jsx
│  │  ├─ VacationsPanel.jsx
│  │  ├─ PersonalReminders.jsx
│  │  ├─ NotificationsPanel.jsx
│  │  ├─ SettingsPanel.jsx
│  │  └─ UI/
│  ├─ data/appDefaults.js
│  ├─ dev/seedData.js
│  ├─ hooks/useTurnoData.js
│  ├─ schemas/
│  ├─ services/
│  │  ├─ authService.js
│  │  ├─ dataStore.js / dataMigration.js
│  │  ├─ emailService.js
│  │  ├─ localScheduleReader.js
│  │  ├─ importService.js / importValidation.js
│  │  ├─ repositories/
│  │  └─ supabaseClient.js
│  └─ utils/
│     ├─ date.js / schedule.js / compensation.js
│     └─ shiftBlockNormalization.js
├─ supabase/
│  ├─ migrations/
│  ├─ functions/process-schedule-import/index.ts
│  └─ tests/rls.test.sql
├─ tests/
└─ scripts/
```

### Organización técnica

- `App.jsx` coordina la aplicación y las vistas principales.
- `useTurnoData.js` concentra la carga, migración, actualizaciones y persistencia con debounce/reintentos.
- `dataStore.js` decide entre Supabase y fallback local.
- `repositories/` separa operaciones de perfiles, períodos, vacaciones, recordatorios y configuración.
- `utils/schedule.js` calcula el estado diario, cambios de turno y presentación del calendario.
- `utils/compensation.js` aplica descansos compensatorios conocidos y defaults de horarios 2027.
- `localScheduleReader.js` extrae texto de PDF, usa OCR para imágenes/PDF escaneado y devuelve períodos para revisión.

**Observación de arquitectura:** hay una base razonable de separación por servicios, repositorios, hooks y utilidades. La deuda principal es que parte de la UI usa componentes reutilizables Tailwind y otra parte mantiene estilos inline mediante `THEME`, lo que dificulta una consistencia visual completa.

## 4. Funcionalidades detectadas

| Funcionalidad | Estado | Observaciones |
|---|---|---|
| Autenticación | Parcial | Registro, login, enlace mágico y solicitud de recuperación. Falta flujo visible para fijar nueva contraseña. |
| Dashboard | Completa para MVP | Muestra turno/estado del día, próximo bloque, descansos, vacaciones y sábado libre cuando existen datos. |
| Calendario mensual | Completa para MVP | Diferencia turno L-V, sábado trabajado/libre, domingo trabajado, vacaciones y compensatorio por color/leyenda. |
| Períodos/horarios | Completa para MVP | CRUD de bloques, horarios L-V, sábado, domingo, notas y días compensatorios. |
| Reglas dominicales | Completa para el caso conocido | Distribuye sábado libre y descansos semanales en períodos dominicales; necesita pruebas con más variantes. |
| Importación local | Parcial funcional | PDF digital, OCR local y texto pegado con revisión editable. No hay historial/undo ni resolución avanzada de conflictos. |
| Importación IA | En desarrollo/separada | Edge Function y `import_jobs` existen, pero la ruta principal no la conecta. También introduce costo y secretos que el producto decidió posponer. |
| Vacaciones | Parcial | Registro y eliminación; estadísticas de días calendario, días laborables y estado. No se observa edición completa ni envío automático de recordatorios. |
| Recordatorios personales | Parcial | Persistencia y controles básicos; no se observa motor de notificación programada. |
| Correo | Parcial | EmailJS conectado y envío manual editable; no automático, no hay historial de envíos ni reintentos de usuario. |
| Compensatorios | Completa para datos cargados | Fechas visibles en formulario, dashboard y calendario. La fuente oficial 2027 está hardcodeada como defaults conocidos. |
| Sábado libre trimestral | Parcial | Modelo y cálculo estimado existen; requiere confirmación real por colaboradora y reglas empresariales más generales. |
| Perfil/configuración | Parcial | Preferencias, correo y sesión; faltan controles operativos y auditoría de cambios visible. |
| Exportación/importación de respaldo | Parcial | Existe respaldo JSON según la interfaz; requiere prueba E2E y documentación de compatibilidad/versiones. |
| Exportaciones CSV/PDF | No implementada | No se detectó un flujo completo de exportación de agenda para usuario final. |

## 5. Flujo funcional actual

### Usuario nuevo

1. Llega a `AuthScreen`.
2. Puede registrar una cuenta con nombre, correo y contraseña, iniciar sesión, pedir enlace mágico o solicitar recuperación.
3. Tras autenticarse, `AuthGate` carga el snapshot del usuario desde Supabase si está configurado; si no, la aplicación puede usar el almacenamiento local.
4. Puede crear un período manual o importar un horario.

### Usuario registrado

- Consulta el dashboard y el calendario.
- Crea o edita bloques de dos semanas.
- Marca sábado trabajado/libre y domingo trabajado/libre.
- Añade fechas compensatorias, notas y vacaciones.
- Gestiona recordatorios personales.
- Redacta y envía manualmente un correo a la dirección configurada.

### Importación

La interfaz permite seleccionar PDF/imagen o pegar texto. `localScheduleReader.js` intenta extraer texto con PDF.js; para imagen o PDF sin texto usa Tesseract. La pantalla muestra resultados editables y exige confirmar antes de guardar. El flujo marca conflictos por fechas, pero no ofrece todavía una resolución guiada por registro ni una vista comparativa con el documento original.

### Creación, edición y eliminación

Los bloques tienen formulario de edición y eliminación. Vacaciones y recordatorios tienen persistencia y eliminación; la edición completa de vacaciones no está tan desarrollada como la de períodos. `useTurnoData.js` encola la persistencia con debounce y reintentos. En Supabase, `appRepository.js` sincroniza filas eliminadas y guarda el snapshot completo.

### Recordatorios y correo

El usuario selecciona un tipo de aviso, modifica asunto y mensaje, y pulsa enviar. El botón es manual. Las casillas de “Próximo turno”, “Sábado y domingo”, “Vacaciones” y “Personal” funcionan actualmente como preferencias, pero no hay proceso que las consuma para programar envíos.

## 6. Modelo de datos

### Entidades principales

| Entidad | Campos relevantes | Relaciones |
|---|---|---|
| `profiles` | `id`, `full_name`, `organization`, `email`, `timezone`, `locale` | `id` referencia `auth.users.id` |
| `organizations` | `id`, `name`, `owner_id`, `created_at` | Dueño en `auth.users` |
| `memberships` | `organization_id`, `user_id`, `role` | Une usuario y organización; roles `colaborador`, `supervisor`, `admin` |
| `shift_blocks` | nombre, estado, fechas, L-V, sábado, domingo, notas, fuente, versión | Pertenece a usuario; puede apuntar a organización/importación |
| `compensation_dates` | `shift_block_id`, `user_id`, `date` | Depende de período y usuario |
| `vacations` | etiqueta, fechas, recordatorios, notas | Pertenece a usuario |
| `personal_reminders` | título, fecha, categoría, prioridad, completado | Pertenece a usuario |
| `free_saturday_rules` | fecha ancla, intervalo en meses, fin estimado, confirmado, activo | Pertenece a usuario |
| `notification_settings` | correo, preferencias, `lead_hours` | Una fila por usuario |
| `notification_queue` | tipo, payload, fecha programada, estado, intentos, error | Pertenece a usuario; actualmente sin worker operativo detectado |
| `audit_log` | entidad, entidad, acción, diff, fecha | Pertenece a usuario; política solo de lectura |
| `import_jobs` | archivo, mime, tamaño, estado, JSON extraído, confianza, error | Pertenece a usuario; soporta ruta de importación remota |
| Storage `schedule-imports` | archivos privados bajo carpeta por `auth.uid()` | Políticas de lectura, inserción y borrado por propietario |

### Reglas de integridad

Las migraciones aplican checks de rango de fechas, estados, roles, horarios y tamaño de importación. `shift_blocks` usa una exclusión PostgreSQL para impedir rangos superpuestos por usuario. La migración posterior permite una jornada de sábado que termina a medianoche, necesaria para horarios como `4:30 p. m. - 12:00 a. m.`.

### Riesgo del modelo actual

El modelo remoto es más completo que el modelo que la UI consume hoy: existen `notification_queue` y `audit_log`, pero no se observó un worker de notificaciones ni escritura consistente de auditoría desde cada acción. Esto puede crear una falsa sensación de trazabilidad si no se implementa el proceso completo.

## 7. Análisis UX/UI

### Evidencia visual

Las capturas proporcionadas durante el desarrollo muestran una interfaz ya legible en calendario, dashboard, períodos y correo. También documentan problemas que fueron corregidos o están en transición: formularios inicialmente desordenados, botón de guardado fuera de vista, campos “Por confirmar” cuando faltaban datos, observaciones poco claras y el formulario de autenticación colapsado en algunos tamaños.

### Calificaciones

| Criterio | Nota | Justificación |
|---|---:|---|
| Usabilidad | 7/10 | Los flujos principales existen y usan textos en español; importación y correo aún requieren entender pasos manuales. |
| Accesibilidad | 5/10 | Hay `role="dialog"`, `aria-modal`, alertas y botones con iconos; faltan más asociaciones `label`/`id`, foco administrado en modales, pruebas con teclado/lector y contraste formal. |
| Estética | 7/10 | Paleta consistente, tarjetas limpias, iconografía Lucide y calendario visual. La mezcla de estilos y algunos layouts históricos reduce uniformidad. |
| Claridad visual | 6/10 | El calendario comunica bien estados; los avisos de correo y el formulario de importación todavía pueden confundirse con procesos automáticos o dejar acciones fuera del primer viewport. |

### Mejoras UX prioritarias

1. Convertir los formularios largos en secciones claras: “Fechas”, “Horario semanal”, “Descansos”, “Notas” y una barra de acciones fija.
2. Mostrar en el calendario y en el dashboard el motivo del descanso con lenguaje de usuario: “Descanso por domingo trabajado”, no solo una nota técnica.
3. Separar visualmente “Enviar ahora” de “Programar aviso”; hoy solo existe el primer comportamiento.
4. Añadir un estado visible de guardado remoto: guardando, guardado, pendiente y error con reintentar.
5. Mantener un único sistema visual: tokens CSS/Tailwind o componentes UI, evitando mezclar estilos inline sin una razón de compatibilidad.
6. Añadir foco inicial y retorno de foco en modales, `id`/`htmlFor`, mensajes de error junto al campo y navegación completa por teclado.

## 8. Seguridad

### Controles confirmados en código

- Supabase usa la clave anónima pública del cliente, no una `service_role` en el código observado.
- RLS está habilitado en perfiles, períodos, vacaciones, recordatorios, reglas de sábado, configuración, cola, auditoría e importaciones.
- Las políticas principales comparan `user_id` o `id` con `auth.uid()`.
- El bucket de importaciones es privado y restringe la ruta de objetos a la carpeta del usuario.
- El frontend usa React, que escapa texto renderizado; no se detectó una inserción directa equivalente a `dangerouslySetInnerHTML` en los archivos revisados.
- El `.gitignore` excluye `.env`.

### Riesgos y pendientes

- Los roles de `memberships` existen en la base, pero no se observa autorización de interfaz o políticas organizacionales para supervisor/admin. Hoy el diseño es esencialmente “cada usuario ve lo suyo”.
- EmailJS desde navegador expone el identificador público y permite abuso si no se agregan límites, validación y protección contra spam. No se debe tratar como servicio transaccional confiable sin controles adicionales.
- La solicitud de recuperación existe, pero falta completar el cambio de contraseña después del enlace.
- La política de auditoría permite lectura al usuario, pero no se detectó un mecanismo completo que registre todas las operaciones sensibles.
- No se verificaron cabeceras HTTP, CSP, CORS, cookies, HTTPS, rate limiting, gestión de sesiones en hosting, protección anti-abuso, backups ni alertas.
- `supabase/tests/rls.test.sql` documenta escenarios, pero no existe evidencia en este informe de que se hayan ejecutado contra el proyecto remoto con dos usuarios reales.

**Conclusión de seguridad:** buena base de aislamiento por usuario en SQL, pero **no apta para declarar producción** hasta completar pruebas RLS entre cuentas y la revisión del entorno desplegado.

## 9. Rendimiento

### Observaciones

- `npm run build` terminó correctamente, pero Vite reportó chunks superiores a 500 kB.
- El bundle principal generado fue de aproximadamente `1,099.27 kB` (`319.55 kB` gzip) y el worker PDF de `1,271.91 kB`; Vite marcó ambos como una carga relevante para la primera experiencia, especialmente en móvil.
- `pdfjs-dist` y `tesseract.js` son dependencias grandes y no deberían formar parte de la carga inicial del dashboard.
- La persistencia remota guarda el snapshot y sincroniza filas eliminadas; en una aplicación multiusuario grande esto puede provocar más escrituras de las necesarias.
- El hook tiene debounce/reintentos, lo cual reduce ráfagas, pero no reemplaza una estrategia de mutaciones por entidad.

### Recomendaciones

1. Cargar `ScheduleImportPanel` y `localScheduleReader` con `import()` solo al abrir importar horario.
2. Separar PDF.js y Tesseract en chunks de importación y mostrar progreso real.
3. Cambiar `saveAppSnapshot` por operaciones incrementales o una cola de mutaciones por entidad.
4. Añadir paginación o límites de consulta al historial de recordatorios/importaciones.
5. Medir Lighthouse, Web Vitals y memoria en móvil antes de fijar un objetivo de producción.

**NO VERIFICADO:** no se ejecutó Lighthouse, perfil de React, medición de Web Vitals ni prueba en dispositivo móvil real durante esta auditoría.

## 10. Calidad del código

**Calificación: 7/10.**

### Fortalezas

- Separación por servicios, repositorios, hooks, esquemas y utilidades.
- Migración de datos aditiva y no destructiva en `dataMigration.js`.
- Validaciones de horarios y fechas con pruebas automatizadas.
- Reglas de negocio de compensatorios encapsuladas en `compensation.js` y `schedule.js`.
- Código lintable y build reproducible en el estado auditado.
- Existe una Edge Function con esquema de extracción y estados de revisión.

### Deuda técnica

- JavaScript sin tipos estáticos; el dominio de horarios se beneficiaría de TypeScript o tipos compartidos.
- Se mezclan estilos inline, tokens de `THEME` y Tailwind.
- La configuración de horarios oficiales 2027 está hardcodeada para una persona.
- No se detectaron pruebas de componentes ni E2E del flujo crítico: registro, segundo usuario, importación, confirmación, persistencia y correo.
- La UI y los servicios contienen caminos de producto simultáneos: importación local gratuita y pipeline IA remoto.
- La operación de snapshot completo es sencilla para el MVP, pero menos escalable y más difícil de auditar que mutaciones explícitas.

## 11. Preparación para producción

### Listo o cercano

- Build de producción: ✅
- Lint: ✅
- Pruebas unitarias actuales: ✅ 19/19
- Rutas principales de dashboard/calendario/períodos: ✅ para MVP
- Persistencia Supabase y RLS base: ✅ en migraciones
- Variables de entorno excluidas del commit: ✅ en configuración observada
- Importación local con revisión antes de guardar: ✅

### Requiere mejoras

- Recuperación de contraseña: ⚠️ falta pantalla de nueva contraseña.
- Avisos: ⚠️ envío manual; preferencias todavía no disparan envíos.
- Importación: ⚠️ falta resolución avanzada de conflictos, historial y decidir si se elimina o se completa la ruta IA.
- UX responsiva y accesibilidad: ⚠️ requiere pruebas sistemáticas.
- Rendimiento: ⚠️ dividir bundle de PDF/OCR.
- Datos: ⚠️ editar vacaciones y auditoría/cola no están completas a nivel de producto.
- Operación: ⚠️ falta CI, monitoreo, backups y procedimiento de despliegue.

### Impiden declarar producción

- ❌ No hay mecanismo backend/cron/worker que garantice correos automáticos.
- ❌ No hay evidencia de prueba de aislamiento con dos cuentas en el entorno remoto.
- ❌ No se ha validado seguridad del hosting ni configuración de Auth/Storage en producción.
- ❌ La recuperación de contraseña queda incompleta para un usuario real.
- ❌ No existe cobertura E2E del recorrido más importante.

## 12. Roadmap recomendado

### Fase 1: correcciones críticas

1. Completar recuperación de contraseña con `onAuthStateChange`/flujo de sesión y `auth.updateUser({ password })`.
2. Ejecutar prueba real con dos cuentas: cada cuenta debe crear datos y confirmar que no puede leer ni modificar los de la otra.
3. Crear un worker seguro para `notification_queue` o declarar explícitamente que el correo es solo manual.
4. Añadir manejo de error de persistencia con reintento visible y evitar estados ambiguos.
5. Añadir pruebas E2E mínimas para auth, período, calendario, vacaciones, importación y correo simulado.

### Fase 2: mejoras funcionales

1. Editar vacaciones y recordatorios con el mismo nivel del formulario de períodos.
2. Implementar resolución de conflictos de importación: reemplazar, conservar, combinar o cancelar.
3. Añadir historial de importaciones y registro de envíos.
4. Hacer configurable el calendario de descansos compensatorios por empresa.
5. Confirmar y versionar los horarios oficiales en una fuente de datos importable, no solo en defaults del código.

### Fase 3: experiencia premium

1. Rediseñar el formulario largo con pasos y barra de acciones fija.
2. Implementar PWA/offline con indicador de sincronización.
3. Añadir vista semanal y exportación a calendario/CSV/PDF.
4. Incorporar accesibilidad WCAG práctica: foco, teclado, labels, contraste, reduced motion y lector de pantalla.
5. Añadir métricas de vacaciones y horas con explicaciones comprensibles.

### Fase 4: escalabilidad comercial

1. Introducir organizaciones, invitaciones y roles efectivos.
2. Separar configuración de empresa, reglas laborales y calendario de cada colaborador.
3. Crear auditoría append-only administrable y política de retención.
4. Llevar correos a un proveedor transaccional backend con límites, plantillas versionadas y observabilidad.
5. Añadir CI/CD, migraciones protegidas, backups, monitoreo, soporte y documentación de onboarding.

## 13. Oportunidades de evolución

### Para colaboradores de Banco General

Es viable como herramienta personal de consulta y recordatorios. La ventaja inmediata es traducir un horario rotativo complejo a un calendario diario con descansos visibles. El riesgo es depender de la exactitud del documento origen y de reglas laborales que pueden variar; por eso la revisión humana antes de guardar debe mantenerse.

### Para otras empresas con turnos rotativos

El dominio es reusable si se extraen los defaults específicos de Itzel, se parametrizan las reglas de descanso y se agrega configuración por organización. La base de `organizations` y `memberships` ya anticipa esa dirección, pero las políticas y la UI de roles aún no están implementadas como producto.

### Como SaaS

Tiene potencial en sectores con rotaciones de dos semanas, descansos compensatorios y calendarios variables. Para ser SaaS necesita aislamiento probado, roles, onboarding, facturación o límites, auditoría, soporte, privacidad, disponibilidad y un motor de notificaciones confiable.

### Como aplicación móvil

La interfaz tiene prioridad móvil y puede evolucionar a PWA antes de una app nativa. La mayor oportunidad móvil es recibir recordatorios, consultar el turno sin conexión y fotografiar el horario. El mayor riesgo técnico móvil es el costo de OCR y la sincronización offline/conflictos.

## 14. Informe final

### Fortalezas principales

- El producto resuelve un problema concreto y fácil de explicar.
- El calendario visual comunica estados laborales y descansos.
- Supabase, RLS y repositorios dan una base real de persistencia multiusuario.
- La importación local evita costos de IA y conserva privacidad del documento.
- El flujo de revisión antes de guardar es adecuado para OCR imperfecto.
- Hay pruebas automatizadas para fechas, horarios, compensatorios, migración e importación.

### Debilidades principales

- La automatización de notificaciones está modelada, pero no ejecutada.
- La recuperación de contraseña no cierra el ciclo.
- El modelo de negocio todavía está mezclado con datos específicos de Itzel 2027.
- Falta cobertura de integración y E2E.
- El bundle inicial es pesado para una aplicación móvil.
- La consistencia visual y accesibilidad todavía necesitan una pasada dedicada.

### Riesgos principales

- Usuario que cree que recibirá avisos automáticos cuando solo existe envío manual.
- Datos mal interpretados por OCR o texto pegado sin una resolución de conflicto suficientemente explícita.
- RLS aparentemente correcto pero no probado con dos cuentas reales.
- Abuso del correo EmailJS desde el cliente.
- Pérdida o confusión de datos si el snapshot completo falla durante una actualización parcial.

### Las próximas 10 acciones si yo fuera CTO

1. Congelar el alcance actual como beta privada y documentar qué significa “manual” frente a “automático”.
2. Completar y probar recuperación de contraseña.
3. Ejecutar una prueba de aislamiento con dos cuentas reales en Supabase.
4. Decidir formalmente entre importación local como producto principal o mantener la ruta IA como módulo opcional.
5. Añadir E2E del recorrido completo de una colaboradora.
6. Implementar el worker de `notification_queue` antes de prometer recordatorios automáticos.
7. Dividir PDF.js/Tesseract del bundle inicial.
8. Extraer los horarios 2027 de Itzel a datos versionados y separar reglas generales del caso demo.
9. Normalizar la UI con componentes accesibles y realizar una revisión móvil/teclado.
10. Preparar CI/CD, backups, monitoreo, política de errores y checklist de despliegue antes de invitar usuarios externos.

## 15. Evidencia y limitaciones de esta auditoría

### Evidencia consultada

- `package.json`: scripts y dependencias.
- `README.md` y `.env.example`: alcance, configuración y modo local/remoto.
- `src/App.jsx`, `src/components/`, `src/hooks/useTurnoData.js`: flujos de interfaz y persistencia.
- `src/services/dataStore.js`, `src/services/repositories/`, `src/services/authService.js`: acceso a datos y autenticación.
- `src/services/localScheduleReader.js`, `ScheduleImportPanel.jsx`, `importService.js`: importación.
- `src/utils/date.js`, `schedule.js`, `compensation.js`: reglas de fechas, turnos y descansos.
- `supabase/migrations/`: esquema, RLS, Storage e importaciones.
- `supabase/functions/process-schedule-import/index.ts`: pipeline remoto de visión.
- `tests/` y ejecución local de `npm run test`, `npm run lint`, `npm run build`.
- Capturas visuales aportadas durante la conversación: login, dashboard, calendario, períodos, importación y correo.

### Verificaciones ejecutadas

```text
npm run test   -> 19 pruebas, 19 aprobadas
npm run lint   -> correcto, sin errores reportados
npm run build  -> correcto; advertencia de chunks grandes
```

### Limitaciones

- La verificación visual automatizada del navegador no pudo completarse en esta sesión porque el control de Windows no identificó con suficiente confianza la URL activa. Las conclusiones visuales se basan en las capturas suministradas y en la revisión estática de los componentes.
- No se ejecutó una prueba de penetración ni un escaneo de seguridad del hosting.
- No se verificaron métricas Lighthouse, Web Vitals, lector de pantalla, navegador móvil real o carga concurrente.
- No se hizo una consulta destructiva ni se modificó la base remota durante esta auditoría.
- No se exponen aquí valores de `.env`, claves públicas completas ni secretos de Supabase/EmailJS.

**Conclusión:** TurnoPro está en una posición sólida para una beta privada controlada. La siguiente inversión técnica no debe centrarse primero en más pantallas, sino en cerrar autenticación, aislamiento, notificaciones, pruebas y operación. Con esas áreas resueltas, el producto puede pasar de herramienta personal funcional a plataforma confiable para turnos rotativos.
