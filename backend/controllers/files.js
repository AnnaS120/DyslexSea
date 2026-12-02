const File = require('../models/Files')

async function index(req, res) {
    try {
        const files = await File.getAll()
        res.status(200).json(files)
    } catch (err) {
        res.status(500).json({error: err.message})
    }
}

module.exports = {index}







// add to database

// get one by ___

// update - name, color, icon

// delete