const File = require('../models/Files')
const {fetchDoiData, filterDoi} = require('../services/doi_extractor');

async function index(req, res) {
    try {
        const files = await File.getAll()
        res.status(200).json(files)
    } catch (err) {
        res.status(500).json({error: err.message})
    }
}


const createFileRecord = async (req, res) => {
    try {
        const { user_id, doi } = req.body;

        if (!doi) {
            return res.status(400).json({
                error: "DOI is required"
            })
        }

        const data = await fetchDoiData(doi);
        console.log("DOI fetched successfully");
        //const extract = await filterDoi(data);
        console.log("Extracted data:", data);
        const result = await File.create(user_id, extract)
        console.log("Saved to database:", result);

        res.status(201).json(result);

    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

module.exports = {index, createFileRecord}







// add to database

// get one by ___

// update - name, color, icon

// delete