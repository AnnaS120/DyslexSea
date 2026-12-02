const db = require('../database/connect')

class User {

    constructor({user_id, name, password, email}) {
        this.id = user_id
        this.username = name
        this.password = password
        this.email = email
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
}

module.exports = User;