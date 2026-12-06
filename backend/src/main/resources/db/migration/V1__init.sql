-- Flyway runs each V<number>__<name>.sql file once, in order, and remembers it in the
-- flyway_schema_history table. To change the schema later, add V2__something.sql;
-- never edit this file after it has run.

CREATE TABLE users (
    id            BIGSERIAL PRIMARY KEY,
    username      VARCHAR(50)  NOT NULL UNIQUE,
    password_hash VARCHAR(100) NOT NULL,          -- BCrypt hash, never the real password
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

-- One row per user. Matches the UserProfile type in src/models/user-profile.ts.
CREATE TABLE user_profiles (
    user_id        BIGINT PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
    age            INTEGER,
    gender         VARCHAR(10) NOT NULL DEFAULT '',   -- '' | 'male' | 'female'
    weight_kg      DOUBLE PRECISION,
    height_cm      DOUBLE PRECISION,
    smoking_status VARCHAR(20) NOT NULL DEFAULT '',   -- '' | 'never' | 'quit-long' | 'quit-recent' | 'current'
    updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- The answers to one assessment. Each assessment asks different questions, so the answers are
-- one JSON object ({"field": value, ...}) instead of one column per question.
CREATE TABLE assessment_answers (
    id             BIGSERIAL PRIMARY KEY,
    user_id        BIGINT      NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    assessment_key VARCHAR(40) NOT NULL,              -- 'diabetes', 'heart', ...
    answers        JSONB       NOT NULL DEFAULT '{}',
    calculated     BOOLEAN     NOT NULL DEFAULT FALSE,
    updated_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, assessment_key)
);

-- One row each time the user presses "Calculate". The newest row is the "latest" result.
CREATE TABLE results (
    id             BIGSERIAL PRIMARY KEY,
    user_id        BIGINT      NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    assessment_key VARCHAR(40) NOT NULL,
    total          INTEGER     NOT NULL,
    tier_key       VARCHAR(40) NOT NULL,
    tier_label     VARCHAR(100) NOT NULL,
    calculated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX results_user_key_time ON results (user_id, assessment_key, calculated_at DESC);
