TRUNCATE TABLE
    user_account

RESTART IDENTITY;

-- CREATE TABLE user_account (
--     user_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
--     username VARCHAR(30) UNIQUE NOT NULL,
--     password CHAR(60) NOT NULL
-- );

INSERT INTO user_account (username, password)
VALUES
    ('username1', 'password1'),
    ('username2', 'password1'),
    ('username3', 'password3');