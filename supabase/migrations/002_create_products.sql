-- Products table for public listing
create table if not exists products (
  id text primary key,
  name text not null,
  description text null,
  image_url text null,
  external_link text not null,
  score boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_created_at_idx on products (created_at desc);
