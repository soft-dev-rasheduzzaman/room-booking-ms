-- Run AFTER creating 4 users in Authentication > Users (admin@, student1@, student2@, club@pu.edu.bd)
update profiles set role='admin'
where id = (select id from auth.users where email='admin@pu.edu.bd');

do $$
declare uids uuid[]; rids uuid[]; i int; st timestamptz;
  stat text[] := array['approved','pending','approved','rejected'];
begin
  select array_agg(id) into uids from profiles;
  select array_agg(id order by name) into rids from rooms;
  for i in 1..24 loop
    st := date_trunc('day', now()) + make_interval(days => 1 + i/12, hours => 9 + (i%3)*3);
    insert into bookings (room_id,user_id,start_time,end_time,purpose,status)
    values (rids[1 + (i%12)], uids[1 + (i % array_length(uids,1))],
      st, st + interval '2 hours', 'Seed booking #'||i, stat[1 + (i%4)]);
  end loop;
end $$;
