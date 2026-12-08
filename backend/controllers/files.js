const File = require('../models/Files')
const { fetchDoiData, filterDoi } = require('../services/doi_extractor');
const { extractText } = require('../services/full_text_extractor');
const { uploadFile } = require('../services/pdf_storage');
const { generateSummary } = require('../AI/ai');

const FILE_COLOURS = ['soft-blue', 'pale-yellow', 'soft-green', 'peach']
const supabase = require('../database/supabase');


// Generate a temporary URL for a PDF stored in Supabase
async function getPdfUrl(pdfPath) {
    if (!pdfPath) {
        return null;
    }

    const { data, error } = await supabase.storage
        .from('original_pdf')
        .createSignedUrl(pdfPath, 60 * 60);

    if (error) {
        throw new Error(error.message);
    }

    return data.signedUrl;
}


async function index(req, res) {
    try {
        const { user_id } = req.query

        if (!user_id) {
            return res.status(400).json({
                error: 'User ID is required'
            })
        }

        const files = await File.getAll(user_id);

        const filesWithUrls = await Promise.all(
            files.map(async (file) => ({
                ...file,
                pdf_url: await getPdfUrl(file.pdf_path)
            }))
        );

        res.status(200).json(filesWithUrls);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
}


const createFileRecord = async (req, res) => {
    try {
        const { user_id } = req.body;

        if (!user_id) {
            return res.status(400).json({
                error: 'User ID is required'
            });
        }

        if (!req.file) {
            return res.status(400).json({
                error: 'PDF file is required'
            });
        }

        const pdfData = await extractText(req.file.buffer);

        const doi = pdfData.doi;
        const full_text = pdfData.full_file;

        console.log(doi);
        console.log(full_text);

        if (!doi) {
            return res.status(400).json({
                error: "DOI is required"
            });
        }

        const duplicate = await File.checkDuplicate(user_id, doi);

        if (duplicate) {
            return res.status(409).json({
                error: "You have already uploaded this paper."
            });
        }

        const data = await fetchDoiData(doi);
        console.log("DOI fetched successfully");

        const extract = await filterDoi(data);
        console.log("Extracted data:", extract);

        const summary = await generateSummary(
            extract.title,
            full_text
        );

        console.log("Generated summary:", summary);

        const pdfPath = await uploadFile(user_id, req.file);

        console.log("Supabase PDF path:", pdfPath);

        const result = await File.sendAll(
            user_id,
            extract,
            full_text,
            pdfPath,
            req.file.originalname,
            summary
        );

        console.log("Saved to database:", result);

        const pdfUrl = await getPdfUrl(pdfPath);

        res.status(201).json({
            ...result,
            pdf_url: pdfUrl
        });

    } catch (error) {
        console.error(error.stack);

        res.status(400).json({
            error: error.message
        });
    }
};


async function show(req, res) {
    try {
        const title = req.params.title;
        const file = await File.getOneByFileTitle(title);

        if (!file) {
            return res.status(404).json({
                error: 'File not found'
            });
        }

        const pdfUrl = await getPdfUrl(file.pdf_path);

        res.status(200).json({
            ...file,
            pdf_url: pdfUrl
        });

    } catch (err) {
        res.status(404).json({
            error: err.message
        });
    }
}


async function destroy(req, res) {
    try {
        const title = req.params.title;
        const file = await File.getOneByFileTitle(title);

        const result = await file.destroy();

        res.status(204).end();

    } catch (err) {
        res.status(404).json({
            error: err.message
        });
    }
}

async function updateColor(req, res) {
    try {
        const { file_id } = req.params
        const { user_id, color } = req.body

        if(!user_id) {
            return res.status(400).json({ error: 'User ID is required' })
        }

        if (color !== null && !FILE_COLOURS.includes(color)) {
            return res.status(400).json({error: 'Invalid colour' })
        }

        const file = await File.updateColor(file_id, user_id, color)
        res.status(200).json(file)
    } catch (err) {
        res.status(404).json({ error: err.message})
    }
}

async function updatePreferences(req, res) {
    try {
        const { file_id } = req.params
        const { user_id, preferences } = req.body

        if (!user_id) {
            return res.status(400).json({ error: 'User ID is required' })
        }

        if (
            !preferences ||
            typeof preferences !== 'object' ||
            Array.isArray(preferences)
        ) {
            return res.status(400).json({ error: 'Valid preferences are required' })
        }

        const file = await File.updatePreferences(file_id, user_id, preferences)
        res.status(200).json({ preferences: file.preferences })
    } catch (err) {
        res.status(404).json({ error: err.message })
    }
}

module.exports = {index, createFileRecord, show, destroy, updateColor, updatePreferences}

// add to database

// get one by ___

// update - name, color, icon

// delete