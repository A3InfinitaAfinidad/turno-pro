alter table public.shift_blocks
  drop constraint if exists shift_blocks_saturday_time_range;

alter table public.shift_blocks
  add constraint shift_blocks_saturday_time_range check (
    saturday_start is null
    or saturday_end is null
    or saturday_end > saturday_start
    or (saturday_end = time '00:00' and saturday_start <> time '00:00')
  );
