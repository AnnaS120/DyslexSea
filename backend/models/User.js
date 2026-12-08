const db = require('../database/connect')

class User {

    constructor({user_id, name, password, email, preferences}) {
        this.id = user_id
        this.name = name
        this.password = password
        this.email = email
        this.preferences = preferences ?? {};
    }

    static async getOneByID(id) {
        const response = await db.query("SELECT * FROM user_account WHERE user_id = $1", [id])
        if (response.rows.length != 1) {
            throw new Error ("Unable to locate user.")
        }
        return new User(response.rows[0])
    }

    static async getOneByEmail(email) {
        const response = await db.query("SELECT * FROM user_account WHERE email = $1", [email])
        if (response.rows.length != 1) {
            throw new Error ("Unable to locate user.")
        }
        return new User (response.rows[0])
    }

    static async create(data) {
        if (!data.name) {
            throw new Error("Name is missing")
        }
        if (!data.password) {
            throw new Error ("Password is missing")
        }

        if (!data.email) {
            throw new Error ("Email is missing")
        }
        
        const response = await db.query("INSERT INTO user_account (name, password, email) VALUES ($1, $2, $3) RETURNING *;", [data.name, data.password, data.email])

        return new User(response.rows[0]);
    }

    static async updatePreferences(user_id, preferences) {
        const response = await db.query(
            `UPDATE user_account
            SET preferences = $1
            WHERE user_id = $2
            RETURNING preferences;`,
            [JSON.stringify(preferences), user_id]
        );

        if (response.rows.length === 0) {
            throw new Error('User not found');
        }

        return response.rows[0];
    }

    static async getPreferences(user_id) {
        const response = await db.query(
            'SELECT preferences FROM user_account WHERE user_id = $1;',
            [user_id]
        );

        if (response.rows.length === 0) {
            throw new Error('User not found');
        }

        return response.rows[0];
    }
}

module.exports = User;