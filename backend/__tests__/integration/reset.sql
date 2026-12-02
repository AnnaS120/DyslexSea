TRUNCATE TABLE
    user_account

RESTART IDENTITY;

-- DROP TABLE IF EXISTS user_account;

-- CREATE TABLE user_account (
--     user_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
--     name VARCHAR(30) UNIQUE NOT NULL,
--     password CHAR(60) NOT NULL,
--     email VARCHAR(320) NOT NULL
-- );

INSERT INTO user_account (name, password, email)
VALUES
    ('username1', 'password1', 'email1@email.com'),
    ('username2', 'password1', 'email2@email.com'),
    ('username3', 'password3', 'email3@email.com');