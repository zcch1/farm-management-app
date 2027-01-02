ALTER TABLE sessions ALTER COLUMN expired_at SET NOT NULL;
ALTER TABLE sessions ALTER COLUMN expired_at SET DEFAULT now() + '1day';