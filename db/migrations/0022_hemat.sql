-- Padanan Postgres untuk db/d1/0006_hemat.sql.
alter table exams add column if not exists hemat boolean not null default false;
