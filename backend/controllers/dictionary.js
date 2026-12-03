const Dictionary = require('../models/Dictionary')

async function getDefinition(req, res) {
    try {
        const { word } = req.params;
        const data = await Dictionary.fetchDefinition(word)

        if (!data) {
            return res.status(404).json({ error: 'Word not found' })
        }

        res.status(200).json(Dictionary.extractDefinition(data))
    } catch (e) {
        console.error(e)
        res.status(500).json({ error: 'Internal server error' })
    }
}

module.exports = { getDefinition }