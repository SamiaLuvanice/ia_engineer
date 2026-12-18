-- Accounts table for sign-up
-- password_hash stores bcrypt output (salt embedded). No separate salt column.
create table if not exists accounts (
  id text primary key,
  first_name text not null,
  last_name text not null,
  email text not null unique,
  password_hash text not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Keep updated_at fresh (optional trigger can be added later)
create index if not exists accounts_email_idx on accounts (lower(email));
