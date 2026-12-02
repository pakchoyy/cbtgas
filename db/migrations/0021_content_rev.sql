-- Padanan Postgres untuk db/d1/0005_content_rev.sql.
alter table exams add column if not exists content_rev integer not null default 0;
