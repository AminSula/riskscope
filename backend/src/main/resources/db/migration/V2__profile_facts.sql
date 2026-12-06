-- Answers that don't change over time (family history, ethnicity, ...).
-- They are asked once in a check and then kept on the profile, so rechecks skip them.
-- One JSON object: {"familyDiabetes": "yes", "ethnicity": "no", ...}
ALTER TABLE user_profiles ADD COLUMN facts JSONB NOT NULL DEFAULT '{}';
