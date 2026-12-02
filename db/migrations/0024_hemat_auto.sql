-- Padanan Postgres untuk db/d1/0008_hemat_auto.sql.
alter table exams add column if not exists hemat_auto boolean not null default true;
