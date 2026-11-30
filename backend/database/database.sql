DROP TABLE IF EXISTS user_account CASCADE;
DROP TABLE IF EXISTS dictionary CASCADE;
DROP TABLE IF EXISTS file_storage CASCADE;
DROP TABLE IF EXISTS faq;

CREATE TABLE user_account (
    user_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username VARCHAR(30) UNIQUE NOT NULL,
    password CHAR(60) NOT NULL
);


CREATE TABLE dictionary (
    dictionary_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    word VARCHAR (50) UNIQUE NOT NULL,
    description VARCHAR (500) NOT NULL,
    user_id INT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES user_account(user_id)
);


CREATE TABLE file_storage (
    file_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id INT NOT NULL,
    doi VARCHAR(512) UNIQUE NOT NULL,
    title VARCHAR(500) NOT NULL,
    abstract TEXT,
    journal_name VARCHAR(500),
    publisher VARCHAR(500),
    publication_date DATE,
    article_url TEXT,
    full_file TEXT,
    summary TEXT,
    FOREIGN KEY (user_id) REFERENCES user_account(user_id)
);


CREATE TABLE faq (
    faq_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    details VARCHAR (1000) NOT NULL
);


INSERT INTO faq (details)
VALUES
('write faq answers for chatbot to pull from');



INSERT INTO user_account (username, password)
VALUES
('user1', 'password1'),
('user2', 'password2'),
('user3', 'password3');