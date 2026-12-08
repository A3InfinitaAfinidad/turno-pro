-- Smoke test manual para ejecutar en un proyecto Supabase de pruebas.
-- Requiere dos usuarios de Auth y ejecutar cada bloque autenticado con el JWT
-- correspondiente. El resultado esperado es cero filas del otro usuario.

-- Usuario A:
-- select set_config('request.jwt.claim.sub', '<UUID_USUARIO_A>', true);
-- insert into public.personal_reminders (user_id, title) values ('<UUID_USUARIO_A>', 'Privado A');
-- select count(*) from public.personal_reminders where user_id = '<UUID_USUARIO_B>'; -- 0

-- Usuario B:
-- select set_config('request.jwt.claim.sub', '<UUID_USUARIO_B>', true);
-- select count(*) from public.personal_reminders where user_id = '<UUID_USUARIO_A>'; -- 0
-- update public.personal_reminders set title = 'No autorizado'
--   where user_id = '<UUID_USUARIO_A>'; -- 0 filas afectadas
