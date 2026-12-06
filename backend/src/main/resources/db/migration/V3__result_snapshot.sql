-- What a result was based on: the answers and profile at the moment "See my result" was pressed.
-- The result page shows these, so an old result never changes when the profile changes later.
-- Results saved before this migration have none (NULL) and show today's answers instead.
ALTER TABLE results ADD COLUMN answers JSONB;
ALTER TABLE results ADD COLUMN profile JSONB;
