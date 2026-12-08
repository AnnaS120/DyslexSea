DROP TABLE IF EXISTS user_account CASCADE;
DROP TABLE IF EXISTS dictionary CASCADE;
DROP TABLE IF EXISTS file_storage CASCADE;
DROP TABLE IF EXISTS faq;

CREATE TABLE user_account (
    user_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(30) UNIQUE NOT NULL,
    password CHAR(60) NOT NULL,
    email VARCHAR(320) NOT NULL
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
    doi VARCHAR(512),
    title VARCHAR(500) NOT NULL,
    abstract TEXT,
    authors TEXT,
    journal_name VARCHAR(500),
    publisher VARCHAR(500),
    publication_date DATE,
    article_url TEXT,
    full_text TEXT,
    summary TEXT,
    color VARCHAR,
    pdf_path TEXT,
    original_filename TEXT,
    preferences JSON,
    FOREIGN KEY (user_id) REFERENCES user_account(user_id),
    UNIQUE (user_id, doi)
);


CREATE TABLE faq (
    faq_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    details VARCHAR (1000) NOT NULL
);


INSERT INTO faq (details)
VALUES
('write faq answers for chatbot to pull from');



INSERT INTO user_account (name, password, email)
VALUES
('user1', 'password1', 'email1@email.com'),
('user2', 'password2', 'email2@email.com'),
('user3', 'password3', 'email3@email.com');