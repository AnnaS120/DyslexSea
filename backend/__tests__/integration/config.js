const { Pool } = require('pg')
const fs = require('fs')
require('dotenv').config()

const resetSQL = fs.readFileSync(__dirname + '/reset.sql').toString()

const resetTestDB = async () => {
    if (!process.env.TEST_DB_URL) {
        throw new Error('TEST_DB_URL is missing')
    }

    const db = new Pool({
        connectionString: process.env.TEST_DB_URL
    })

    try {
        await db.query(resetSQL)

        console.log('Test DB reset successfully')

    } catch (err) {
        console.log('Could not reset the Test DB', err)
        throw err

    } finally {
        await db.end()
    }
}

module.exports = { resetTestDB }