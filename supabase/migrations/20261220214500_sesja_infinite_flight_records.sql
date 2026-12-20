create table public.sr_flight_records (
 pilot text primary key,
 alias text not null,
 semester int not null check(semester between 1 and 100000),
 bosses int not null check(bosses>=0),
 ects bigint not null check(ects>=0),
 seconds int not null check(seconds>=0),
 conditions int not null check(conditions>=0),
 weapon int not null check(weapon between 0 and 5),
 level int not null check(level between 1 and 5),
 created_at timestamptz not null default now()
);
alter table public.sr_flight_records enable row level security;
revoke all on public.sr_flight_records from public,anon,authenticated;
grant select,insert,update,delete on public.sr_flight_records to service_role;
create function public.sr_flight_best(p jsonb) returns void language sql security invoker set search_path='' as $$
 insert into public.sr_flight_records as old (pilot,alias,semester,bosses,ects,seconds,conditions,weapon,level)
 select pilot,alias,semester,bosses,ects,seconds,conditions,weapon,level from jsonb_populate_record(null::public.sr_flight_records,p)
 on conflict (pilot) do update set alias=excluded.alias,semester=excluded.semester,bosses=excluded.bosses,ects=excluded.ects,seconds=excluded.seconds,conditions=excluded.conditions,weapon=excluded.weapon,level=excluded.level,created_at=now()
 where (excluded.semester,excluded.bosses,excluded.ects,excluded.seconds)>(old.semester,old.bosses,old.ects,old.seconds);
$$;
revoke all on function public.sr_flight_best(jsonb) from public,anon,authenticated;
grant execute on function public.sr_flight_best(jsonb) to service_role;