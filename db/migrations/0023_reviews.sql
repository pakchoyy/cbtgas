-- Padanan Postgres untuk db/d1/0007_reviews.sql.
create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  school_id uuid references schools(id) on delete cascade,
  user_id uuid references users(id) on delete set null,
  exam_id uuid references exams(id) on delete set null,
  author text not null, context text not null default '',
  rating int not null default 5 check (rating between 1 and 5),
  body text not null check (length(body) between 5 and 400),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create unique index if not exists reviews_user_exam on reviews (user_id, exam_id) where exam_id is not null;
create index if not exists reviews_public on reviews (hidden, created_at);
