create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, full_name, role, club_name)
  values (new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)),
    'user', new.raw_user_meta_data->>'club_name');
  return new;
end; $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function handle_new_user();

insert into rooms (name,type,building,capacity,equipment) values
('Room 401','classroom','Main Building',60,'Projector, AC'),
('Room 402','classroom','Main Building',50,'Projector'),
('Room 305','classroom','Block B',40,'Whiteboard'),
('Room 306','classroom','Block B',45,'Projector, AC'),
('Lab 1 (Programming)','lab','CSE Building',40,'40 PCs'),
('Lab 2 (Networking)','lab','CSE Building',30,'Routers, Switches'),
('Lab 3 (Cyber Security)','lab','CSE Building',30,'Kali VMs'),
('Lab 4 (Hardware)','lab','EEE Building',25,'Oscilloscopes'),
('Seminar Hall A','seminar','Admin Block',120,'Stage, Sound'),
('Seminar Room B','seminar','Admin Block',40,'Projector'),
('Seminar Room C','seminar','Library',30,'TV Screen'),
('Conference Room','seminar','Admin Block',20,'Video Conferencing');
