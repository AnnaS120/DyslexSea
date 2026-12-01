TRUNCATE TABLE
    file_storage,
    dictionary,
    user_account

RESTART IDENTITY CASCADE;

INSERT INTO user_account (username, password)
VALUES
    ('username1', 'password1'),
    ('username2', 'password1'),
    ('username3', 'password3');