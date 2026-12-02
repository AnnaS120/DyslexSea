const db = require('../database/connect')

class File {
    constructor({file_id, user_id, doi, title, abstract, journal_name, publisher, publication_date, article_url, full_file, summary, color}){
        this.file_id = file_id
        this.user_id = user_id
        this.doi = doi
        this.title = title
        this.abstract = abstract
        this.journal_name = journal_name
        this.publisher = publisher
        this.publication_date = publication_date
        this.article_url = article_url
        this.full_file = full_file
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
}

module.exports = File
