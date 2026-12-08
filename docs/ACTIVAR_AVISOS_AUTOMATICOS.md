# Activar avisos automaticos

La aplicacion ya tiene las funciones desplegadas y usa EmailJS para el envio gratuito. Este paso conecta el programador de Supabase con esas funciones.

## 1. Rotar el secreto de cron

En PowerShell, dentro de `C:\Users\aizpr\turno-pro`, genera un valor propio y ejecuta:

```powershell
$cronSecret = "TurnoPro-$(New-Guid)-$(New-Guid)"
npx supabase secrets set TURNOPRO_CRON_SECRET="$cronSecret" --yes
```

Conserva temporalmente el valor de `$cronSecret` para pegarlo en el SQL Editor. No lo subas al repositorio ni lo pongas en `VITE_`.

## 2. Ejecutar en Supabase SQL Editor

Primero comprueba qué secretos ya existen:

```sql
select name
from vault.decrypted_secrets
where name in ('turnopro_project_url', 'turnopro_cron_secret');
```

`turnopro_project_url` ya puede existir si una ejecución anterior avanzó parcialmente. No intentes crearlo de nuevo. Reemplaza `PEGA_EL_MISMO_SECRETO` por el valor generado en PowerShell y ejecuta solo la sentencia que corresponda:

```sql
create schema if not exists extensions;
create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;

select vault.create_secret(
  'PEGA_EL_MISMO_SECRETO',
  'turnopro_cron_secret'
);

select cron.schedule(
  'turnopro-schedule-notifications',
  '0,15,30,45 * * * *',
  $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'turnopro_project_url') || '/functions/v1/schedule-notifications',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-turnopro-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'turnopro_cron_secret')
    ),
    body := '{}'::jsonb
  ) as request_id;
  $$
);

select cron.schedule(
  'turnopro-send-notifications',
  '5,20,35,50 * * * *',
  $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'turnopro_project_url') || '/functions/v1/send-notifications',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-turnopro-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'turnopro_cron_secret')
    ),
    body := '{}'::jsonb
  ) as request_id;
  $$
);
```

Si `turnopro_cron_secret` también aparece en la consulta inicial, reemplaza la sentencia `vault.create_secret` por esta actualización:

```sql
select vault.update_secret(
  (select id from vault.secrets where name = 'turnopro_cron_secret'),
  'PEGA_EL_MISMO_SECRETO',
  'turnopro_cron_secret',
  null
);
```

## 3. Verificar

```sql
select jobid, jobname, schedule, active
from cron.job
where jobname like 'turnopro-%';

select jobid, status, return_message, start_time
from cron.job_run_details
order by start_time desc
limit 10;
```

El primer job prepara los avisos cada 15 minutos. El segundo los envia cinco minutos despues. La clave de deduplicacion evita enviar el mismo aviso varias veces.

Supabase recomienda combinar `pg_cron` y `pg_net` para invocar Edge Functions y guardar los secretos usados por el job en Vault.
