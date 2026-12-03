const File = require('../models/Files')
const {fetchDoiData, filterDoi} = require('../services/doi_extractor');
const { extractText } = require('../services/full_text_extractor');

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
        const { user_id } = req.body;

        const pdfData = await extractText(req.file.buffer);

        const doi = pdfData.doi;
        console.log(doi);
        const full_text = pdfData.full_file;
        console.log(full_text);

        if (!doi) {
            return res.status(400).json({
                error: "DOI is required"
            })
        }

        const data = await fetchDoiData(doi);
        console.log("DOI fetched successfully");
        const extract = await filterDoi(data);
        console.log("Extracted data:", extract);
        const result = await File.sendAll(user_id, extract, full_text)
        console.log("Saved to database:", result);

        res.status(201).json(result);

    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

async function show(req,res) {
    try {
        let title = req.params.title
        const file = await File.getOneByFileTitle(title)
        res.status(200).json(file)
    } catch (err) {
        res.status(404).json({error: err.message})
    }
}

async function destroy(req,res) {
    try {
        const title = req.params.title
        const file = await File.getOneByFileTitle(title)
        const result = await file.destroy()
        res.status(204).end()
    } catch (err) {
        res.status(404).json({error: err.message})
    }
}


module.exports = {index, createFileRecord, show, destroy}







// add to database

// get one by ___

// update - name, color, icon

// delete