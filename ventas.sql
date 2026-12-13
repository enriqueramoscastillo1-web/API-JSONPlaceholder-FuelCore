-- Ejecutar una vez en un proyecto nuevo de Supabase.
begin;
create table public.ventas (
 id uuid primary key default gen_random_uuid(),
 propietario uuid not null default auth.uid() references auth.users(id),
 created_at timestamptz not null default now(),
 bomba int not null check (bomba between 1 and 8),
 combustible text not null check (combustible in ('Superior','Regular','Diésel')),
 colaborador text not null check (length(trim(colaborador))>0),
 turno text not null check (turno in ('Mañana','Tarde','Noche')),
 pago text not null check (pago in ('Efectivo','Tarjeta','Transferencia')),
 precio numeric(6,2) not null check (precio>0),
 galones numeric(8,2) not null check (galones>0),
 total numeric(12,2) not null check (total=round(precio*galones,2))
);
alter table public.ventas enable row level security;
revoke all on public.ventas from anon, authenticated;
grant select,insert,update,delete on public.ventas to authenticated;
create policy ventas_propias on public.ventas for all to authenticated
using (propietario = (select auth.uid()))
with check (propietario = (select auth.uid()));
commit;
