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

## Fase B: avisos sin costo de IA

- La ruta de importación con visión queda opcional y desactivada; la importación principal continúa siendo local con PDF.js/Tesseract.
- Para correo backend se selecciona Resend Free: la página oficial documenta 3.000 correos al mes y 100 al día. Referencia: https://resend.com/pricing (verificado el 4 de diciembre de 2026).
- La API de Resend se consume únicamente desde `supabase/functions/send-notifications`; `RESEND_API_KEY` y `RESEND_FROM_EMAIL` son Secrets de Supabase, nunca variables `VITE_`.
- La tabla `notification_queue` usa `channel`, `dedupe_key` y `read_at`. El canal `app` constituye el centro de avisos; `email` requiere desplegar el despachador; `push` queda preparado en el modelo, pero no se presenta como activo.
- Los recordatorios personales admiten hora opcional, anticipación de 0/1 hora/1 día/1 semana, repetición y canales app/correo. Push no se ofrece como activo hasta completar la suscripción PWA.
- `schedule-notifications` y `send-notifications` requieren `TURNOPRO_CRON_SECRET`. La activación de `pg_cron`/`pg_net` es un paso manual del despliegue y no se ejecuta automáticamente desde el cliente.
- La cuenta gratuita de Supabase puede pausar proyectos inactivos; mientras el proyecto esté pausado, pg_cron no genera avisos. Esto debe aparecer en el runbook antes de prometer alertas automáticas.
- El correo manual y el despachador automático pueden usar EmailJS Free. El despachador recibe `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID` y `EMAILJS_PUBLIC_KEY` como Secrets de Supabase, y mantiene Resend como respaldo.
- El aviso de próximo turno se prepara cuando falta el intervalo configurado, que por defecto es un día, con el horario completo del bloque siguiente.

### Activación manual de Fase B

Después de revisar la migración en un proyecto de prueba:

```powershell
npx supabase db push --remote
npx supabase functions deploy schedule-notifications --use-api
npx supabase functions deploy send-notifications --use-api
npx supabase functions deploy send-notification-test --use-api
npx supabase secrets set TURNOPRO_CRON_SECRET=un_valor_largo_aleatorio
npx supabase secrets set RESEND_API_KEY=re_xxx
npx supabase secrets set RESEND_FROM_EMAIL="TurnoPro <avisos@tu-dominio-verificado.com>"
```

La ejecución de `pg_cron` debe configurarse desde Supabase usando el secreto de cron; no se deja un cron activo por defecto para evitar enviar correos sin que la dueña haya verificado el destinatario y el remitente. Antes de activar correo se debe probar primero el canal `app` y revisar que `dedupe_key` impida duplicados.
