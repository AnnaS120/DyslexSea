const db = require('../database/connect')

class File {
    constructor({file_id, user_id, doi, title, abstract, authors, journal_name, publisher, publication_date, article_url, full_text, summary, color}){
        this.file_id = file_id
        this.user_id = user_id
        this.doi = doi
        this.title = title
        this.abstract = abstract
        this.authors = authors
        this.journal_name = journal_name
        this.publisher = publisher
        this.publication_date = publication_date
        this.article_url = article_url
        this.full_text = full_text
        this.summary = summary
        this.color = color
    }

    static async getAll() {
        const response = await db.query('SELECT title FROM file_storage;')

        if (response.rows.length === 0) {
            throw new Error('No files available')
        }

        return response.rows.map(c => new File(c))
    }

    static async sendAll(user_id, data, full_text) {
            const response = await db.query(
            `INSERT INTO file_storage (
                user_id,
                doi,
                title,
                abstract,
                authors,
                journal_name,
                publisher,
                publication_date,
                article_url,
                full_text)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
            RETURNING *`,
            [
            user_id,
            data.doi,
            data.title,
            data.abstract,
            data.authors,
            data.journal_name,
            data.publisher,
            data.publication_date,
            data.article_url,
            full_text
            ]
        );
        return new File(response.rows[0])
    }
    
      static async getOneByFileTitle(title) {
        const response = await db.query('SELECT * FROM file_storage WHERE LOWER(title) = LOWER($1);',
            [title]
        )

        if (response.rows.length != 1) {
            throw new Error ('Unable to locate paper')
        }

        return new File (response.rows[0])
    }

        async destroy() {
        try{
            let response = await db.query('DELETE FROM file_storage WHERE title = $1 RETURNING *;',
            [this.title]
        )
        return new File(response.rows[0])
        } catch (err){
            throw new Error("Cannot delete.")
        }
    }


}

module.exports = File
