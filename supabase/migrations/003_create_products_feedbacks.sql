-- Product feedbacks (ratings + comments)
create table if not exists products_feedbacks (
  id text primary key,
  score int not null,
  comment text not null,
  created_at timestamptz not null default now(),
  created_by text not null,
  product_id text not null,
  constraint products_feedbacks_score_range check (score >= 1 and score <= 5)
);

create index if not exists products_feedbacks_product_id_idx
  on products_feedbacks (product_id);

create index if not exists products_feedbacks_created_at_idx
  on products_feedbacks (created_at desc);
