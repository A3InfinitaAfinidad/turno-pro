# Decisiones técnicas

## Fase 0: protección de datos

- El seed personalizado se carga únicamente en desarrollo mediante una importación dinámica. La aplicación productiva inicia con un estado vacío si la cuenta aún no tiene datos.
- Las migraciones son aditivas: conservan registros existentes y solo incorporan campos faltantes.
- La exportación JSON se ejecuta desde el navegador sobre el estado actualmente cargado, por lo que sirve como respaldo antes de futuras migraciones de backend.
- Las escrituras se agrupan durante 250 ms, se procesan en orden y reintentan hasta tres veces para evitar duplicados y reducir condiciones de carrera.
- La Fase 0 protegió el flujo local y dejó la migración remota para la siguiente fase.

## Fase 1: backend oficial

- Supabase es el único backend remoto. Firebase fue retirado del runtime y de las dependencias.
- La aplicación exige sesión Supabase cuando las variables públicas están configuradas; sin ellas conserva el modo local de desarrollo.
- La UI consume repositorios y no importa el cliente Supabase directamente desde los componentes.
- Los IDs nuevos se generan como UUID para cumplir el esquema PostgreSQL. Los respaldos heredados reciben UUIDs nuevos durante la importación explícita.
- Las eliminaciones remotas se sincronizan mediante snapshots completos por usuario, siempre protegidos por RLS.
- El seed de Itzel no se inserta automáticamente en cuentas reales; se mantiene en `src/dev/seedData.js`.

## Fase A: beta controlada

- La recuperación de contraseña usa el evento `PASSWORD_RECOVERY` de Supabase y actualiza la contraseña con `auth.updateUser`.
- El guardado muestra estados accesibles: pendiente, guardando, guardado y error con reintento. Los cambios pendientes generan una advertencia al cerrar la pestaña.
- Los borrados de períodos, vacaciones y recordatorios se pueden deshacer durante ocho segundos. Los períodos pasan primero por una confirmación explícita.
- El flujo RLS automatizado está en `tests/rls.integration.test.mjs`. Se ejecuta con `npm run test:rls` y se omite sin error si faltan `SUPABASE_TEST_URL`, `SUPABASE_TEST_ANON_KEY`, `SUPABASE_TEST_EMAIL_A`, `SUPABASE_TEST_PASSWORD_A`, `SUPABASE_TEST_EMAIL_B` o `SUPABASE_TEST_PASSWORD_B`.
- Las cuentas del test RLS deben ser cuentas de pruebas ya creadas en un proyecto no productivo. El test nunca usa `service_role` ni imprime contraseñas.
