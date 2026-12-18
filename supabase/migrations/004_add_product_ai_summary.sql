-- Cache AI summary of product feedbacks (Mastra + Gemini)
alter table products
  add column if not exists ai_summary text null;

alter table products
  add column if not exists ai_summary_feedback_count integer null;

alter table products
  add column if not exists ai_summary_updated_at timestamptz null;
