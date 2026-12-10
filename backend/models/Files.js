const db = require('../database/connect')

class File {
    constructor({file_id, user_id, doi, title, abstract, authors, journal_name, publisher, publication_date, article_url, full_text, pages, summary, color, pdf_path, original_filename, preferences}){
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
        this.pages = pages
        this.summary = summary
        this.color = color
        this.pdf_path = pdf_path
        this.original_filename = original_filename
        this.preferences = preferences
    }

    static async getAll(user_id) {
        const response = await db.query(
            'SELECT * FROM file_storage WHERE user_id = $1;',
            [user_id]
        )

        return response.rows.map(c => new File(c))
    }

    static async sendAll(
        user_id,
        data,
        full_text,
        pages,
        pdf_path,
        original_filename,
        summary
    ) {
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
                    full_text,
                    pages,
                    summary,
                    pdf_path,
                    original_filename
                    )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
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
                full_text,
                JSON.stringify(pages),
                summary,
                pdf_path,
                original_filename
            ]
        );

        return new File(response.rows[0]);
    }

    static async getOneByFileTitle(title, user_id) {
        const response = await db.query(
            `SELECT * FROM file_storage
            WHERE LOWER(title) = LOWER($1)
            AND user_id = $2;`,
            [title, user_id]
        )

        if (response.rows.length !== 1) {
            throw new Error('Unable to locate paper')
        }

        return new File(response.rows[0])
    }

    static async checkDuplicate(user_id, doi) {
        const response = await db.query(
            `SELECT * FROM file_storage
            WHERE user_id = $1 AND doi = $2;`,
            [user_id, doi]
        )

        return response.rows.length > 0
    }

    static async updateDetails(user_id, file_id, title, color) {
        const response = await db.query(
            `UPDATE file_storage
            SET color = $1, title = $2
            WHERE user_id = $3 AND file_id = $4
            RETURNING *;`,
            [color, title, user_id, file_id]
        );

        if (response.rows.length === 0) {
            throw new Error('file not found');
        }

        return response.rows[0];
    }

    static async updatePreferences(file_id, user_id, preferences) {
        const response = await db.query(
            `UPDATE file_storage
            SET preferences = $1
            WHERE file_id = $2 AND user_id = $3
            RETURNING *;`,
            [JSON.stringify(preferences), file_id, user_id]
        )

        if (response.rows.length != 1) {
            throw new Error('Unable to locate paper')
        }

        return new File(response.rows[0])
    }

    async destroy() {
        try {
            let response = await db.query(
                'DELETE FROM file_storage WHERE title = $1 RETURNING *;',
                [this.title]
            )
            return new File(response.rows[0])
        } catch (err) {
            throw new Error("Cannot delete.")
        }
    }
}

module.exports = File
