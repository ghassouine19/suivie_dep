-- Add payee column to transactions table
alter table transactions add column if not exists payee text;
